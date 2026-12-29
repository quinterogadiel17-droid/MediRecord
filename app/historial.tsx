import { useState } from "react";
import { Page, Label, Field, Btn, Load, useQuery } from "../src/ui";
import { rows } from "../src/data/store";
import { dayDate, plusDays, requireValue, type Dose } from "../src/domain";
import { DoseCard } from "../src/DoseCard";
export default function History() {
  const initial = { name: "", from: "", to: "", status: "" };
  const [input, set] = useState(initial),
    [f, apply] = useState(initial),
    [page, go] = useState(0);
  const q = useQuery(
    async () => {
      const where = ["at<=?"];
      const args: (string | number)[] = [Date.now()];
      if (f.from) {
        dayDate(f.from);
        where.push("at>=?");
        args.push(new Date(f.from + "T00:00:00").getTime());
      }
      if (f.to) {
        dayDate(f.to);
        where.push("at<?");
        args.push(new Date(plusDays(f.to, 1) + "T00:00:00").getTime());
      }
      requireValue(
        !f.from || !f.to || f.from <= f.to,
        "Revisa el orden de las fechas.",
      );
      if (f.name) {
        where.push("instr(lower(name),lower(?))>0");
        args.push(f.name.trim());
      }
      if (f.status) {
        where.push("status=?");
        args.push(f.status);
      }
      return rows<Dose>(
        "SELECT * FROM agenda WHERE " +
          where.join(" AND ") +
          " ORDER BY at DESC,id LIMIT 21 OFFSET ?",
        ...args,
        page * 20,
      );
    },
    JSON.stringify([f, page]),
  );
  return (
    <Page back title="Historial">
      <Field
        label="Medicamento"
        value={input.name}
        onChangeText={(name) => set({ ...input, name })}
      />
      {(["from", "to"] as const).map((k) => (
        <Field
          key={k}
          label={(k === "from" ? "Desde" : "Hasta") + " (AAAA-MM-DD)"}
          value={input[k]}
          onChangeText={(v) => set({ ...input, [k]: v })}
        />
      ))}
      <Btn
        secondary
        title={"Estado · " + (input.status || "Todos")}
        onPress={() => {
          const states = ["", "Tomada", "Omitida", "Pendiente", "Pospuesta"];
          set({
            ...input,
            status: states[(states.indexOf(input.status) + 1) % states.length],
          });
        }}
      />
      <Btn
        title="Aplicar filtros"
        onPress={() => {
          apply({ ...input });
          go(0);
        }}
      />
      <Btn
        secondary
        title="Limpiar filtros"
        onPress={() => {
          set(initial);
          apply(initial);
          go(0);
        }}
      />
      <Load q={q}>
        {(list) => (
          <>
            {list.length ? (
              list.slice(0, 20).map((d) => <DoseCard key={d.id} dose={d} />)
            ) : (
              <Label>Sin dosis para estos filtros.</Label>
            )}
            {page > 0 && (
              <Btn
                secondary
                title="Página anterior"
                onPress={() => go(page - 1)}
              />
            )}
            {list.length > 20 && (
              <Btn
                secondary
                title="Página siguiente"
                onPress={() => go(page + 1)}
              />
            )}
          </>
        )}
      </Load>
    </Page>
  );
}
