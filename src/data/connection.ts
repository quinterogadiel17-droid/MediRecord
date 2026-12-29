import {
  backupDatabaseAsync,
  openDatabaseAsync,
  type SQLiteDatabase,
} from "expo-sqlite";
import { randomUUID as uuid } from "expo-crypto";
import { schema } from "./schema";
import { requireValue } from "../domain";

let connection: Promise<SQLiteDatabase> | undefined;
export function database() {
  if (!connection)
    connection = openDatabaseAsync("medirecord.db")
      .then(async (db) => {
        await db.execAsync("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
        const version = await db.getFirstAsync<{ user_version: number }>(
          "PRAGMA user_version",
        );
        requireValue(
          (version?.user_version ?? 0) <= 1,
          "Esta base requiere una versión más reciente de MediRecord.",
        );
        if (!version?.user_version)
          await db.withTransactionAsync(async () => {
            await db.execAsync(schema);
            await db.runAsync("INSERT INTO profile(id) VALUES(?)", uuid());
          });
        return db;
      })
      .catch((err) => {
        connection = undefined;
        throw err;
      });
  return connection;
}
let queue = Promise.resolve();
function serialized<T>(
  operation: (db: SQLiteDatabase) => Promise<T>,
): Promise<T> {
  const next = queue.then(async () => operation(await database()));
  queue = next.then(
    () => {},
    () => {},
  );
  return next;
}
export function write<T>(
  operation: (db: SQLiteDatabase) => Promise<T>,
): Promise<T> {
  return serialized(async (db) => {
    let result: T;
    await db.withTransactionAsync(async () => {
      result = await operation(db);
    });
    return result!;
  });
}
export function localSnapshot(restore: boolean) {
  return serialized(async (live) => {
    const snapshot = await openDatabaseAsync("medirecord-backup.db");
    try {
      const source = restore ? snapshot : live;
      const version = await source.getFirstAsync<{ user_version: number }>(
        "PRAGMA user_version",
      );
      requireValue(
        version?.user_version === 1,
        "No hay una copia local compatible para restaurar.",
      );
      const integrity = await source.getFirstAsync<{ integrity_check: string }>(
        "PRAGMA integrity_check",
      );
      const fk = await source.getFirstAsync("PRAGMA foreign_key_check");
      const owner = await source.getFirstAsync("SELECT id FROM profile");
      requireValue(
        integrity?.integrity_check === "ok" && !fk && owner,
        "La copia no superó la verificación de integridad.",
      );
      await backupDatabaseAsync({
        sourceDatabase: source,
        destDatabase: restore ? live : snapshot,
      });
    } finally {
      await snapshot.closeAsync();
    }
  });
}
export async function rows<T>(sql: string, ...args: (string | number)[]) {
  return serialized((db) => db.getAllAsync<T>(sql, args));
}
