import { rows, write } from "./connection";
import {
  dayDate,
  dayKey,
  quantity,
  requireValue,
  type Profile,
  type Prefs,
} from "../domain";

export async function getProfile(): Promise<Profile> {
  const [p] = await rows<Profile>("SELECT * FROM profile");
  const items = await rows<{ kind: string; value: string }>(
    "SELECT kind,value FROM health_items ORDER BY rowid",
  );
  const list = (kind: string) =>
    items
      .filter((i) => i.kind === kind)
      .map((i) => i.value)
      .join("\n");
  return { ...p, allergies: list("allergy"), conditions: list("condition") };
}
export async function saveProfile(p: Profile) {
  if (p.birth) {
    dayDate(p.birth);
    requireValue(p.birth <= dayKey(), "El nacimiento debe ser hoy o antes.");
  }
  for (const v of [p.weight, p.height]) if (v) quantity(v);
  await write(async (db) => {
    await db.runAsync(
      "UPDATE profile SET name=?,birth=?,weight=?,height=?,gender=?,blood=?,notes=? WHERE id=?",
      p.name.trim(),
      p.birth,
      p.weight,
      p.height,
      p.gender,
      p.blood,
      p.notes,
      p.id,
    );
    await db.runAsync("DELETE FROM health_items WHERE profile_id=?", p.id);
    for (const [kind, list] of [
      ["allergy", p.allergies],
      ["condition", p.conditions],
    ]) {
      for (const item of new Set(
        list
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      ))
        await db.runAsync(
          "INSERT INTO health_items VALUES(?,?,?)",
          p.id,
          kind,
          item,
        );
    }
  });
}
export function setPreference(key: keyof Prefs, value: number) {
  const allowed = {
    contrast: [0, 1],
    palette: [0, 1],
    large: [0, 1],
    scale: [100, 120, 140],
    reminders: [0, 1],
  };
  requireValue(allowed[key]?.includes(value), "Preferencia no válida.");
  return write((db) =>
    db.runAsync("UPDATE preferences SET " + key + "=? WHERE id=1", value),
  );
}
