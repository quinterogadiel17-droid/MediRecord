import { requireValue } from "./domain";
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(zone: string) {
  let fmt = formatters.get(zone);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      });
    } catch {
      requireValue(
        false,
        "Zona horaria no válida. Usa un nombre como America/Bogota.",
      );
    }
    formatters.set(zone, fmt);
  }
  return fmt;
}
function projected(epoch: number, zone: string) {
  const parts = Object.fromEntries(
    formatter(zone)
      .formatToParts(epoch)
      .map((p) => [p.type, p.value]),
  );
  return Date.UTC(
    +parts.year,
    +parts.month - 1,
    +parts.day,
    +parts.hour % 24,
    +parts.minute,
  );
}
// Al adelantar el reloj, conservar los minutos dentro del salto. En una hora
// repetida elegir la primera ocurrencia. La clave del día sigue siendo única.
export function occurrenceTime(day: string, time: string, zone = "") {
  if (!zone) return new Date(day + "T" + time + ":00").getTime();
  const wall = Date.parse(day + "T" + time + ":00Z");
  const candidates = [-86400000, 86400000]
    .map((delta) => {
      const instant = wall + delta;
      return wall - (projected(instant, zone) - instant);
    })
    .sort((a, b) => a - b);
  return (
    candidates.find((stamp) => projected(stamp, zone) === wall) ?? candidates[1]
  );
}
