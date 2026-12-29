import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { rows, saveMedicine } from "../src/data/store";
import { quantityText, type Medicine } from "../src/domain";
import {
  Page,
  Card,
  Field,
  Btn,
  Load,
  Label,
  Notice,
  useAction,
  useQuery,
} from "../src/ui";
export default function MedicineRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>(),
    q = useQuery(
      () =>
        id
          ? rows<Medicine>("SELECT * FROM stock WHERE id=?", id)
          : Promise.resolve([]),
      id,
    );
  return (
    <Page back title={id ? "Editar medicamento" : "Nuevo medicamento"}>
      <Load q={q}>
        {(list) =>
          id && !list.length ? (
            <Label>Medicamento no disponible.</Label>
          ) : (
            <Form key={id} med={list[0]} />
          )
        }
      </Load>
    </Page>
  );
}
function Form({ med }: { med?: Medicine }) {
  const r = useRouter(),
    a = useAction();
  const [v, set] = useState({
    name: med?.name ?? "",
    form: med?.form ?? "",
    unit: med?.unit ?? "",
    expiry: med?.expiry ?? "",
    threshold: quantityText(med?.threshold ?? 0),
    initial: "0",
  });
  const fields = [
    ["name", "Nombre"],
    ["form", "Presentación o concentración"],
    ["unit", "Unidad de inventario"],
    ["expiry", "Vencimiento (AAAA-MM-DD, opcional)"],
    ["threshold", "Avisar al llegar a esta cantidad"],
    ["initial", "Cantidad inicial"],
  ] as const;
  return (
    <Card>
      {fields
        .filter(([k]) => !(med && k === "initial"))
        .map(([k, label]) => (
          <Field
            key={k}
            label={label}
            editable={!(med && k === "unit")}
            value={v[k]}
            onChangeText={(x) => set({ ...v, [k]: x })}
            keyboardType={
              k === "threshold" || k === "initial" ? "decimal-pad" : "default"
            }
          />
        ))}
      <Btn
        title="Guardar medicamento"
        disabled={a.busy}
        onPress={() =>
          a.act(async () => {
            const id = await saveMedicine({ ...v, id: med?.id });
            r.replace({ pathname: "/detalle", params: { id } });
          })
        }
      />
      <Notice text={a.message} />
    </Card>
  );
}
