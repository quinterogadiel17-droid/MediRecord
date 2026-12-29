import { useLocalSearchParams, useRouter } from "expo-router";
import { Page, Load, Card, Btn, Label, useQuery } from "../src/ui";
import { rows } from "../src/data/store";
import {
  expiryStatus,
  quantityText,
  type Medicine,
  type Treatment,
} from "../src/domain";
export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    r = useRouter();
  const q = useQuery(async () => {
    const [[m], tx, moves] = await Promise.all([
      rows<Medicine>("SELECT * FROM stock WHERE id=?", id),
      rows<Treatment>("SELECT * FROM treatments WHERE medicine_id=?", id),
      rows<{ id: string; delta: number; at: number; reason: string }>(
        "SELECT * FROM movements WHERE medicine_id=? ORDER BY at DESC LIMIT 100",
        id,
      ),
    ]);
    return { m, tx, moves };
  }, id);
  return (
    <Page back title="Detalle del medicamento">
      <Load q={q}>
        {({ m, tx, moves }) =>
          m ? (
            <>
              <Card tinted>
                <Label size={25} bold>
                  {m.name}
                </Label>
                <Label>{m.form}</Label>
                <Label bold>
                  {quantityText(m.balance)} {m.unit} disponibles
                </Label>
                <Label>
                  Umbral · {quantityText(m.threshold)} {m.unit}
                </Label>
                <Label>
                  Vencimiento · {m.expiry || "Sin registrar"}{" "}
                  {expiryStatus(m.expiry)}
                </Label>
              </Card>
              <Btn
                secondary
                title="Editar medicamento"
                onPress={() =>
                  r.push({ pathname: "/medicamento", params: { id } })
                }
              />
              <Btn
                secondary
                title="Actualizar inventario"
                onPress={() =>
                  r.push({ pathname: "/inventario", params: { id } })
                }
              />
              <Label bold heading size={20}>
                Tratamientos
              </Label>
              {tx.length ? (
                tx.map((t) => (
                  <Label key={t.id}>
                    {quantityText(t.quantity)} {m.unit} · {t.start} ·{" "}
                    {t.active ? "Vigente según fechas" : "Finalizado"}
                  </Label>
                ))
              ) : (
                <Label>Sin tratamientos asociados.</Label>
              )}
              <Btn
                title="Gestionar tratamientos"
                onPress={() =>
                  r.push({ pathname: "/tratamientos", params: { id } })
                }
              />
              <Label bold heading size={20}>
                Últimos movimientos
              </Label>
              {moves.length ? (
                moves.map((v) => (
                  <Card key={v.id}>
                    <Label bold>{v.reason}</Label>
                    <Label>
                      {quantityText(v.delta)} {m.unit} ·{" "}
                      {new Date(v.at).toLocaleString("es-CO")}
                    </Label>
                  </Card>
                ))
              ) : (
                <Label>Sin movimientos registrados.</Label>
              )}
            </>
          ) : (
            <Label>Medicamento no disponible.</Label>
          )
        }
      </Load>
    </Page>
  );
}
