import { test, after } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { DatabaseSync, backup } from "node:sqlite";
import { mkdtempSync, rmSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const folder = mkdtempSync(join(tmpdir(), "medirecord-test-"));
const path = join(folder, "records.db");
const sql = new DatabaseSync(path);
after(() => {
  sql.close();
  rmSync(folder, { recursive: true, force: true });
});
function nativeAdapter(sql, filename) {
  return {
    sql,
    filename,
    closeAsync: async () => sql.close(),
    execAsync: async (s) => sql.exec(s),
    runAsync: async (s, ...a) => sql.prepare(s).run(...a),
    getAllAsync: async (s, ...a) => sql.prepare(s).all(...a.flat()),
    getFirstAsync: async (s, ...a) => sql.prepare(s).get(...a),
    async withTransactionAsync(fn) {
      sql.exec("BEGIN");
      try {
        await fn();
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
globalThis.openTestDb = async (name) => {
  if (name === "medirecord.db") return nativeAdapter(sql, path);
  const filename = join(folder, name);
  return nativeAdapter(new DatabaseSync(filename), filename);
};
globalThis.copyTestDb = async ({ sourceDatabase, destDatabase }) =>
  backup(sourceDatabase.sql, destDatabase.filename);
registerHooks({
  resolve(specifier, ctx, next) {
    if (specifier === "expo-sqlite")
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const openDatabaseAsync=globalThis.openTestDb;export const backupDatabaseAsync=globalThis.copyTestDb",
      };
    if (specifier === "expo-crypto") return next("node:crypto", ctx);
    if (
      [
        "./schema",
        "./connection",
        "./profile",
        "./inventory",
        "./schedules",
      ].includes(specifier) ||
      ["../domain", "../timezone", "./domain"].includes(specifier)
    )
      return next(specifier + ".ts", ctx);
    return next(specifier, ctx);
  },
});
const store = await import("../src/data/store.ts");
const { dayKey, plusDays, expiryStatus, quantity } = await import(
  "../src/domain.ts"
);
const today = dayKey(),
  yesterday = plusDays(today, -1);
const medicine = await store.saveMedicine({
  name: "Prueba local",
  form: "Unidad de prueba",
  unit: "unidades",
  expiry: "",
  initial: "2",
  threshold: "1",
});
const tx = await store.createTreatment(medicine, "0,5", yesterday, "", {
  time: "00:00",
  weekdays: "0123456",
});
const lookup = async (day) =>
  (await store.rows("SELECT * FROM agenda WHERE day=?", day))[0];
const balance = async () =>
  (await store.rows("SELECT balance FROM stock WHERE id=?", medicine))[0]
    .balance;

test("reintento concurrente descuenta una sola vez y rechaza un resultado incompatible", async () => {
  const d = await lookup(yesterday);
  await Promise.all([
    store.resolveDose(d.id, "Tomada"),
    store.resolveDose(d.id, "Tomada"),
  ]);
  assert.equal(await balance(), 1500);
  assert.equal(
    (await store.rows("SELECT * FROM movements WHERE record_id IS NOT NULL"))
      .length,
    1,
  );
  await assert.rejects(store.resolveDose(d.id, "Omitida"));
});
test("posponer y omitir conservan cantidad y hora original", async () => {
  const before = await lookup(today);
  await store.resolveDose(before.id, "Pospuesta");
  const after = await lookup(today);
  assert.equal(after.at, before.at);
  assert.ok(after.reminder > Date.now());
  await store.resolveDose(after.id, "Omitida");
  assert.equal(await balance(), 1500);
});
test("falta de saldo revierte registro y consumo conjuntamente", async () => {
  await store.createTreatment(medicine, "4", yesterday, yesterday, {
    time: "09:00",
    weekdays: "0123456",
  });
  const [d] = await store.rows("SELECT * FROM agenda WHERE quantity=4000");
  await assert.rejects(store.resolveDose(d.id, "Tomada"), /stock_insuficiente/);
  assert.equal(
    (await store.rows("SELECT status FROM agenda WHERE id=?", d.id))[0].status,
    "Pendiente",
  );
  await store.adjustStock(medicine, "3", false, "Reposición de prueba");
  await store.resolveDose(d.id, "Tomada");
  assert.equal(await balance(), 500);
});
test("regenerar, editar y finalizar conserva historia y retira futuras", async () => {
  const count = () => sql.prepare("SELECT count(*) n FROM doses").get().n;
  const n = count();
  await store.extendAgenda();
  assert.equal(count(), n);
  const sched = sql
    .prepare("SELECT id FROM schedules WHERE treatment_id=?")
    .get(tx);
  await store.changeSchedule(tx, { time: "22:00", weekdays: "12" }, sched.id);
  assert.equal(
    sql
      .prepare("SELECT count(*) n FROM doses WHERE schedule_id=? AND at>?")
      .get(sched.id, Date.now()).n,
    0,
  );
  await store.endTreatment(tx);
  assert.equal(sql.prepare("SELECT count(*) n FROM records").get().n, 3);
});
test("perfil, preferencias y copia recuperable en SQLite", async () => {
  const p = await store.getProfile();
  await store.saveProfile({
    ...p,
    name: "Prueba",
    allergies: "A\nA",
    conditions: "B",
  });
  assert.equal((await store.getProfile()).allergies, "A");
  await store.setPreference("contrast", 1);
  sql.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  const backup = join(folder, "copia.db");
  copyFileSync(path, backup);
  const restored = new DatabaseSync(backup);
  try {
    assert.equal(
      restored.prepare("PRAGMA integrity_check").get().integrity_check,
      "ok",
    );
    assert.equal(restored.prepare("PRAGMA foreign_key_check").all().length, 0);
    assert.equal(
      restored.prepare("SELECT balance FROM stock").get().balance,
      500,
    );
    assert.equal(
      restored.prepare("SELECT contrast FROM preferences").get().contrast,
      1,
    );
  } finally {
    restored.close();
  }
});
test("vencimientos, fracciones y fechas inválidas", async () => {
  assert.equal(expiryStatus(yesterday, today), "Vencido");
  assert.equal(expiryStatus(today, today), "Vence hoy");
  assert.equal(expiryStatus(plusDays(today, 30), today), "Vence pronto");
  assert.equal(expiryStatus(plusDays(today, 31), today), "");
  assert.equal(quantity("0,125"), 125);
  assert.throws(() => quantity("-2"));
  assert.throws(() => quantity("0.0001"));
  await assert.rejects(
    store.createTreatment(medicine, "1", "2026-02-30", "", {
      time: "08:00",
      weekdays: "1",
    }),
  );
});

test("zona fija, salto estacional y hora repetida", async () => {
  const { occurrenceTime } = await import("../src/timezone.ts");
  const utc = (date, time, zone) =>
    new Date(occurrenceTime(date, time, zone)).toISOString();
  assert.equal(
    utc("2026-03-08", "02:30", "America/New_York"),
    "2026-03-08T07:30:00.000Z",
  );
  assert.equal(
    utc("2026-11-01", "01:30", "America/New_York"),
    "2026-11-01T05:30:00.000Z",
  );
  assert.equal(
    utc("2026-11-23", "08:00", "America/Bogota"),
    "2026-11-23T13:00:00.000Z",
  );
  assert.throws(() =>
    occurrenceTime("2026-11-23", "08:00", "Zona/inexistente"),
  );
});

test("restaurar una instantánea recupera el saldo y las preferencias", async () => {
  await assert.rejects(store.localSnapshot(true), /copia local compatible/);
  const before = await balance();
  await store.localSnapshot(false);
  await store.adjustStock(medicine, "2", false, "Reposición posterior");
  await store.setPreference("contrast", 0);
  await store.localSnapshot(true);
  assert.equal(await balance(), before);
  assert.equal(
    (await store.rows("SELECT contrast FROM preferences"))[0].contrast,
    1,
  );
});

test("estadísticas desde SQLite excluyen futuras y distinguen omisiones y pendientes", async () => {
  const { statistics } = await import("../src/data/statistics.ts");
  const baseline = (await statistics())[2];
  assert.equal(baseline.t, 2);
  assert.equal(baseline.o, 1);
  await store.createTreatment(medicine, "1", yesterday, "", {
    time: "11:00",
    weekdays: "0123456",
  });
  const totals = (await statistics())[2];
  assert.equal(totals.t, 2);
  assert.equal(totals.o, 1);
  const expected =
    3 + 1 + (Date.now() >= new Date(today + "T11:00:00").getTime() ? 1 : 0);
  assert.equal(totals.n, expected);
  assert.equal(totals.percent, Math.round(200 / expected));
  const empty = (await statistics(new Date("2000-01-01T12:00:00")))[0];
  assert.equal(empty.percent, null);
});

test("editar un tratamiento conserva las dosis anteriores y recalcula futuras", async () => {
  const { updateTreatment } = await import("../src/data/schedules.ts");
  const id = await store.createTreatment(medicine, "1", yesterday, "", {
    time: "08:00",
    weekdays: "0123456",
  });
  const [old] = await store.rows(
    "SELECT id,quantity FROM agenda WHERE treatment_id=? AND day=?",
    id,
    yesterday,
  );
  await updateTreatment(id, "0,25", plusDays(today, 3));
  assert.equal(
    (await store.rows("SELECT quantity FROM agenda WHERE id=?", old.id))[0]
      .quantity,
    1000,
  );
  const future = await store.rows(
    "SELECT quantity,day FROM agenda WHERE treatment_id=? AND at>?",
    id,
    Date.now(),
  );
  assert.ok(future.length);
  assert.ok(
    future.every((x) => x.quantity === 250 && x.day <= plusDays(today, 3)),
  );
});

test('el calendario usa su índice sobre un historial de 25000 ocurrencias',t=>{
 const {id}=sql.prepare('SELECT id FROM schedules LIMIT 1').get();
 const start=Date.UTC(1900,0,1);
 sql.exec('BEGIN');
 try{
  const insert=sql.prepare('INSERT INTO doses(id,schedule_id,day,at,quantity) VALUES(?,?,?,?,?)');
  for(let i=0;i<25000;i++){
    const stamp=start+i*86400000;
    insert.run('historial-prueba-'+i,id,new Date(stamp).toISOString().slice(0,10),stamp,1000);
  }
  const query='SELECT * FROM agenda WHERE at>=? AND at<? ORDER BY at';
  const limit=start+30*86400000;
  assert.ok(sql.prepare('EXPLAIN QUERY PLAN '+query).all(start,limit).some(row=>row.detail.includes('calendar')));
  const begin=performance.now();
  const results=sql.prepare(query).all(start,limit);
  t.diagnostic('Consulta de 30 días sobre 25000 ocurrencias: '+(performance.now()-begin).toFixed(2)+' ms en el equipo de prueba.');
  assert.equal(results.length,30);
 }finally{sql.exec('ROLLBACK')}
});
