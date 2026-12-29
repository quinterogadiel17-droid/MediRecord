import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { rows, adjustStock } from "../src/data/store";
import { quantityText, type Medicine } from "../src/domain";
import {
  Page,
  Card,
  Label,
  Btn,
  Field,
  Load,
  Notice,
  useAction,
  useQuery,
  confirmChange,
} from "../src/ui";
export default function Inventory() {
  const { id } = useLocalSearchParams<{ id?: string }>(),
    r = useRouter(),
    a = useAction();
  const [amount, setAmount] = useState(""),
    [reason, setReason] = useState("");
  const q = useQuery(() => rows<Medicine>("SELECT * FROM stock ORDER BY name"));
  return (
    <Page title="Inventario" back>
      <Load q={q}>
        {(list) => {
          const m = list.find((x) => x.id === id);
          return m ? (
            <Card>
              <Label bold size={22}>
                {m.name}
              </Label>
              <Label>
                Disponible · {quantityText(m.balance)} {m.unit}
              </Label>
              <Field
                label={"Cantidad (" + m.unit + ")"}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
              />
              <Field
                label="Motivo del movimiento"
                value={reason}
                onChangeText={setReason}
              />
              <Btn
                title="Registrar reposición"
                disabled={a.busy}
                onPress={() =>
                  a.act(async () => {
                    await adjustStock(m.id, amount, false, reason);
                    setAmount("");
                    setReason("");
                  })
                }
              />
              <Btn
                secondary
                title="Descontar por ajuste"
                disabled={a.busy}
                onPress={() =>
                  confirmChange(
                    "Descontar existencias",
                    "Se registrará el motivo y se reducirá el saldo.",
                    () =>
                      a.act(async () => {
                        await adjustStock(m.id, amount, true, reason);
                        setAmount("");
                        setReason("");
                      }),
                  )
                }
              />
              <Notice text={a.message} />
            </Card>
          ) : list.length ? (
            list.map((m) => (
              <Btn
                key={m.id}
                secondary
                title={m.name + " · " + quantityText(m.balance) + " " + m.unit}
                onPress={() =>
                  r.push({ pathname: "/inventario", params: { id: m.id } })
                }
              />
            ))
          ) : (
            <Label>Agrega un medicamento para comenzar.</Label>
          );
        }}
      </Load>
    </Page>
  );
}
