import { rows } from "./connection";
export async function statistics(now = new Date()) {
  const week = new Date(now);
  week.setHours(0, 0, 0, 0);
  week.setDate(week.getDate() - ((week.getDay() + 6) % 7));
  const periods = [
    { title: "Esta semana", start: week },
    {
      title: "Este mes",
      start: new Date(now.getFullYear(), now.getMonth(), 1),
    },
    { title: "Desde el inicio", start: new Date(0) },
  ];
  return Promise.all(
    periods.map(async ({ title, start }) => {
      const [counts] = await rows<{ n: number; t: number; o: number }>(
        "SELECT count(*) n,count(CASE WHEN status='Tomada' THEN 1 END) t,count(CASE WHEN status='Omitida' THEN 1 END) o FROM agenda WHERE at BETWEEN ? AND ?",
        start.getTime(),
        now.getTime(),
      );
      return {
        ...counts,
        title,
        percent: counts.n ? Math.round((100 * counts.t) / counts.n) : null,
      };
    }),
  );
}
