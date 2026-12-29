export class InputError extends Error {}
export function requireValue(ok: unknown, message: string): asserts ok {
  if (!ok) throw new InputError(message);
}
export const quantityText = (n: number) => String(n / 1000).replace(".", ",");
export function quantity(text: string, allowZero = false) {
  const value = text.trim().replace(",", ".");
  const scaled = Math.round(Number(value) * 1000);
  requireValue(
    /^\d+(\.\d{1,3})?$/.test(value) &&
      Number.isSafeInteger(scaled) &&
      scaled <= 1e12 &&
      (allowZero || scaled > 0),
    "Escribe una cantidad válida con hasta tres decimales.",
  );
  return scaled;
}
export const dayKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
export function dayDate(key: string) {
  const date = new Date(key + "T12:00:00");
  requireValue(
    /^\d{4}-\d\d-\d\d$/.test(key) && dayKey(date) === key,
    "Revisa la fecha. Usa AAAA-MM-DD y un día válido.",
  );
  return date;
}
export function plusDays(key: string, n: number) {
  const date = dayDate(key);
  date.setDate(date.getDate() + n);
  return dayKey(date);
}
export const localTime = (stamp: number) =>
  new Date(stamp).toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
  });
export const prettyDay = (key: string) =>
  dayDate(key).toLocaleDateString("es-CO", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
export function expiryStatus(expiry: string, today = dayKey()) {
  if (!expiry) return "";
  if (expiry < today) return "Vencido";
  if (expiry === today) return "Vence hoy";
  return expiry <= plusDays(today, 30) ? "Vence pronto" : "";
}
export type Medicine = {
  id: string;
  name: string;
  form: string;
  unit: string;
  expiry: string;
  threshold: number;
  balance: number;
};
export type Dose = {
  id: string;
  name: string;
  unit: string;
  medicine_id: string;
  at: number;
  reminder: number | null;
  quantity: number;
  recorded: number | null;
  status: "Pendiente" | "Pospuesta" | "Tomada" | "Omitida";
};
export type Treatment = {
  id: string;
  medicine_id: string;
  name: string;
  unit: string;
  quantity: number;
  start: string;
  end: string;
  active: number;
};
export type Schedule = {
  id: string;
  treatment_id: string;
  time: string;
  weekdays: string;
  through_day: string;
  effective_at: number;
  zone: string;
  start: string;
  end: string;
  quantity: number;
};
export type Profile = {
  id: string;
  name: string;
  birth: string;
  weight: string;
  height: string;
  gender: string;
  blood: string;
  notes: string;
  allergies: string;
  conditions: string;
};
export type Prefs = {
  contrast: number;
  palette: number;
  scale: number;
  large: number;
  reminders: number;
};
export const weekdayNames = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];
