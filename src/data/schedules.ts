import type { SQLiteDatabase } from "expo-sqlite";
import { randomUUID as uuid } from "expo-crypto";
import { write } from "./connection";
import {
  dayDate,
  dayKey,
  plusDays,
  quantity,
  requireValue,
  type Schedule,
} from "../domain";
import { occurrenceTime } from "../timezone";

const scheduleQuery =
  "SELECT s.*,t.start,t.end,t.quantity FROM schedules s JOIN treatments t ON s.treatment_id=t.id WHERE s.active=1 AND t.active=1";
async function generate(db: SQLiteDatabase, until: string) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "local";
  for (const s of await db.getAllAsync<Schedule>(scheduleQuery)) {
    let through = s.through_day;
    const fixedZone = s.zone.startsWith("fixed:") ? s.zone.slice(6) : "";
    if (!fixedZone && s.zone !== zone) {
      await db.runAsync(
        "DELETE FROM doses WHERE schedule_id=? AND at>? AND reminder IS NULL AND id NOT IN (SELECT dose_id FROM records)",
        s.id,
        Date.now(),
      );
      through = plusDays(dayKey(), -1);
    }
    let day = through ? plusDays(through, 1) : s.start;
    if (day < s.start) day = s.start;
    const limit = s.end && s.end < until ? s.end : until;
    for (; day <= limit; day = plusDays(day, 1)) {
      if (!s.weekdays.includes(String(dayDate(day).getDay()))) continue;
      const at = occurrenceTime(day, s.time, fixedZone);
      if (at < s.effective_at) continue;
      await db.runAsync(
        "INSERT INTO doses(id,schedule_id,day,at,quantity) VALUES(?,?,?,?,?) ON CONFLICT(schedule_id,day) DO NOTHING",
        uuid(),
        s.id,
        day,
        at,
        s.quantity,
      );
    }
    await db.runAsync(
      "UPDATE schedules SET through_day=?,zone=? WHERE id=?",
      through > limit ? through : limit,
      fixedZone ? s.zone : zone,
      s.id,
    );
  }
}
export const extendAgenda = (until = plusDays(dayKey(), 35)) =>
  write((db) => generate(db, until));
export type ScheduleInput = {
  time: string;
  weekdays: string;
  fixedZone?: string;
};
function checkSchedule(s: ScheduleInput) {
  requireValue(
    /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time),
    "Escribe una hora válida en formato HH:MM.",
  );
  requireValue(/^[0-6]+$/.test(s.weekdays), "Selecciona al menos un día.");
}
async function insertSchedule(
  db: SQLiteDatabase,
  treatment: string,
  s: ScheduleInput,
  from: number,
) {
  checkSchedule(s);
  const fixedZone = s.fixedZone?.trim() || "";
  occurrenceTime(dayKey(), s.time, fixedZone);
  const overlap = await db.getAllAsync<{ weekdays: string }>(
    "SELECT weekdays FROM schedules WHERE treatment_id=? AND active=1 AND time=?",
    treatment,
    s.time,
  );
  requireValue(
    !overlap.some((row) =>
      [...row.weekdays].some((day) => s.weekdays.includes(day)),
    ),
    "Ya existe un horario para esa hora y día.",
  );
  await db.runAsync(
    "INSERT INTO schedules(id,treatment_id,time,weekdays,zone,effective_at) VALUES(?,?,?,?,?,?)",
    uuid(),
    treatment,
    s.time,
    s.weekdays,
    fixedZone
      ? "fixed:" + fixedZone
      : Intl.DateTimeFormat().resolvedOptions().timeZone || "local",
    from,
  );
}
export async function createTreatment(
  medicine: string,
  amount: string,
  start: string,
  end: string,
  s: ScheduleInput,
) {
  dayDate(start);
  if (end) dayDate(end);
  requireValue(
    start >= plusDays(dayKey(), -366),
    "Admite hasta un año de registro anterior.",
  );
  requireValue(
    !end || end >= start,
    "El fin debe ser igual o posterior al inicio.",
  );
  const n = quantity(amount);
  return write(async (db) => {
    const id = uuid();
    await db.runAsync(
      "INSERT INTO treatments VALUES(?,?,?,?,?,1)",
      id,
      medicine,
      n,
      start,
      end,
    );
    await insertSchedule(db, id, s, 0);
    await generate(db, plusDays(dayKey(), 35));
    return id;
  });
}
async function retireSchedule(db: SQLiteDatabase, id: string) {
  await db.runAsync("UPDATE schedules SET active=0 WHERE id=?", id);
  await db.runAsync(
    "DELETE FROM doses WHERE schedule_id=? AND at>? AND id NOT IN(SELECT dose_id FROM records)",
    id,
    Date.now(),
  );
}
export function changeSchedule(
  treatment: string,
  s: ScheduleInput,
  previous?: string,
) {
  return write(async (db) => {
    const live = await db.getFirstAsync(
      "SELECT id FROM treatments WHERE active=1 AND id=?",
      treatment,
    );
    requireValue(live, "El tratamiento está finalizado.");
    if (previous) await retireSchedule(db, previous);
    await insertSchedule(db, treatment, s, Date.now());
    await generate(db, plusDays(dayKey(), 35));
  });
}
export function endTreatment(id: string) {
  return write(async (db) => {
    for (const row of await db.getAllAsync<{ id: string }>(
      "SELECT id FROM schedules WHERE treatment_id=?",
      id,
    ))
      await retireSchedule(db, row.id);
    await db.runAsync("UPDATE treatments SET active=0 WHERE id=?", id);
  });
}

export function updateTreatment(id: string, amount: string, end: string) {
  const n = quantity(amount);
  if (end) dayDate(end);
  return write(async (db) => {
    const treatment = await db.getFirstAsync<{ start: string }>(
      "SELECT start FROM treatments WHERE id=? AND active=1",
      id,
    );
    requireValue(treatment, "El tratamiento está finalizado.");
    requireValue(
      !end || end >= treatment.start,
      "El fin debe ser igual o posterior al inicio.",
    );
    const now = Date.now();
    await db.runAsync(
      "UPDATE treatments SET quantity=?,end=? WHERE id=?",
      n,
      end,
      id,
    );
    const schedules = await db.getAllAsync<Schedule>(
      "SELECT * FROM schedules WHERE treatment_id=? AND active=1",
      id,
    );
    for (const s of schedules) {
      await retireSchedule(db, s.id);
      await insertSchedule(
        db,
        id,
        {
          time: s.time,
          weekdays: s.weekdays,
          fixedZone: s.zone.startsWith("fixed:") ? s.zone.slice(6) : "",
        },
        now,
      );
    }
    await generate(db, plusDays(dayKey(), 35));
  });
}
