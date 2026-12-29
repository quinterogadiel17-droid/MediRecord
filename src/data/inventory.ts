import { randomUUID as uuid } from "expo-crypto";
import { write } from "./connection";
import { dayDate, quantity, requireValue } from "../domain";

export async function saveMedicine(input: {
  id?: string;
  name: string;
  form: string;
  unit: string;
  expiry: string;
  threshold: string;
  initial: string;
}) {
  const { id, name, form, unit, expiry } = input;
  requireValue(
    name.trim() && form.trim() && unit.trim(),
    "Completa nombre, presentación y unidad.",
  );
  if (expiry) dayDate(expiry);
  const threshold = quantity(input.threshold, true);
  const initial = quantity(input.initial, true);
  return write(async (db) => {
    const key = id ?? uuid();
    if (id)
      await db.runAsync(
        "UPDATE medicines SET name=?,form=?,expiry=?,threshold=? WHERE id=?",
        name.trim(),
        form.trim(),
        expiry,
        threshold,
        id,
      );
    else {
      await db.runAsync(
        "INSERT INTO medicines SELECT ?,id,?,?,?,?,? FROM profile",
        key,
        name.trim(),
        form.trim(),
        unit.trim(),
        expiry,
        threshold,
      );
      if (initial)
        await db.runAsync(
          "INSERT INTO movements VALUES(?,?,NULL,?,?,?)",
          uuid(),
          key,
          initial,
          "Existencia inicial",
          Date.now(),
        );
    }
    return key;
  });
}
export function adjustStock(
  medicine: string,
  amount: string,
  subtract: boolean,
  reason: string,
) {
  const n = quantity(amount);
  requireValue(reason.trim(), "Escribe el motivo del movimiento.");
  return write((db) =>
    db.runAsync(
      "INSERT INTO movements VALUES(?,?,NULL,?,?,?)",
      uuid(),
      medicine,
      subtract ? -n : n,
      reason.trim(),
      Date.now(),
    ),
  );
}
export function resolveDose(
  id: string,
  status: "Tomada" | "Omitida" | "Pospuesta",
) {
  return write(async (db) => {
    const dose = await db.getFirstAsync<{
      medicine_id: string;
      quantity: number;
      status: string;
      at: number;
    }>("SELECT * FROM agenda WHERE id=?", id);
    requireValue(dose, "La dosis ya no está disponible.");
    if (dose.status === status && status !== "Pospuesta") return;
    requireValue(
      !["Tomada", "Omitida"].includes(dose.status),
      "Esta dosis ya tiene un resultado.",
    );
    requireValue(dose.at <= Date.now(), "Esta dosis aún no corresponde.");
    if (status === "Pospuesta") {
      await db.runAsync(
        "UPDATE doses SET reminder=? WHERE id=?",
        Date.now() + 15 * 60000,
        id,
      );
      return;
    }
    const record = uuid();
    await db.runAsync(
      "INSERT INTO records VALUES(?,?,?,?)",
      record,
      id,
      status,
      Date.now(),
    );
    if (status === "Tomada")
      await db.runAsync(
        "INSERT INTO movements VALUES(?,?,?,?,?,?)",
        uuid(),
        dose.medicine_id,
        record,
        -dose.quantity,
        "Toma registrada",
        Date.now(),
      );
  });
}
