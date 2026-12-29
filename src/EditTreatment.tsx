import { useState } from "react";
import { Btn, Field, Notice, useAction } from "./ui";
import { quantityText, type Treatment } from "./domain";
import { updateTreatment } from "./data/schedules";
export function EditTreatment({ treatment }: { treatment: Treatment }) {
  const [editing, setEditing] = useState(false),
    [amount, setAmount] = useState(""),
    [end, setEnd] = useState("");
  const a = useAction();
  if (!editing)
    return (
      <>
        <Btn
          secondary
          title="Editar cantidad y fin"
          onPress={() => {
            setAmount(quantityText(treatment.quantity));
            setEnd(treatment.end);
            setEditing(true);
          }}
        />
        <Notice text={a.message} />
      </>
    );
  return (
    <>
      <Field
        label={"Cantidad por dosis (" + treatment.unit + ")"}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
      />
      <Field
        label="Fin (opcional, AAAA-MM-DD)"
        value={end}
        onChangeText={setEnd}
      />
      <Btn
        title="Guardar cambios futuros"
        disabled={a.busy}
        onPress={() =>
          a.act(async () => {
            await updateTreatment(treatment.id, amount, end);
            setEditing(false);
          }, "Tratamiento actualizado.")
        }
      />
      <Btn
        secondary
        title="Cancelar edición"
        onPress={() => setEditing(false)}
      />
      <Notice text={a.message} />
    </>
  );
}
