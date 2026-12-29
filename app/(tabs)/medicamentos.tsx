import { useState } from "react";
import { useRouter } from "expo-router";
import { Page, Field, Btn, Load, Card, Label, useQuery } from "../../src/ui";
import { rows } from "../../src/data/store";
import { dayKey, quantityText, type Medicine } from "../../src/domain";
export default function Medicines() {
  const router = useRouter(),
    [search, set] = useState(""),
    [page, toPage] = useState(0);
  const q = useQuery(
    () =>
      rows<Medicine & { amounts: string | null }>(
        `SELECT m.*, (SELECT group_concat(t.quantity, ',') FROM treatments t WHERE t.medicine_id=m.id AND active=1 AND t.start<=? AND (t.end='' OR t.end>=?)) amounts FROM stock m WHERE instr(lower(m.name),lower(?))>0 ORDER BY m.name COLLATE NOCASE,m.id LIMIT 21 OFFSET ?`,
        dayKey(),
        dayKey(),
        search.trim(),
        page * 20,
      ),
    JSON.stringify([search, page]),
  );
  return (
    <Page title="Medicamentos">
      <Field
        label="Buscar medicamento"
        value={search}
        onChangeText={(v) => {
          set(v);
          toPage(0);
        }}
      />
      <Btn
        title="Agregar medicamento"
        icon="add"
        onPress={() => router.push("/medicamento")}
      />
      <Load q={q}>
        {(list) => {
          return (
            <>
              {list.length ? (
                list.slice(0, 20).map((m) => (
                  <Card key={m.id}>
                    <Label size={21} bold>
                      ✚ {m.name}
                    </Label>
                    <Label>
                      {m.form} · {quantityText(m.balance)} {m.unit} disponibles
                    </Label>
                    <Label>
                      {m.amounts
                        ? "Dosis por tratamiento: " +
                          m.amounts
                            .split(",")
                            .map((n) => quantityText(+n) + " " + m.unit)
                            .join(" / ")
                        : "Sin tratamiento activo"}
                    </Label>
                    <Label>Vencimiento · {m.expiry || "Sin registrar"}</Label>
                    <Btn
                      secondary
                      title="Abrir detalle"
                      onPress={() =>
                        router.push({
                          pathname: "/detalle",
                          params: { id: m.id },
                        })
                      }
                    />
                  </Card>
                ))
              ) : (
                <Label>
                  {search
                    ? "Sin coincidencias."
                    : "Aún no hay medicamentos registrados."}
                </Label>
              )}
              {page > 0 && (
                <Btn
                  secondary
                  title="Página anterior"
                  onPress={() => toPage(page - 1)}
                />
              )}
              {list.length > 20 && (
                <Btn
                  secondary
                  title="Página siguiente"
                  onPress={() => toPage(page + 1)}
                />
              )}
            </>
          );
        }}
      </Load>
    </Page>
  );
}
