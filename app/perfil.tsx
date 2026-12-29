import { useState } from "react";
import {
  Page,
  Card,
  Field,
  Btn,
  Load,
  Notice,
  useQuery,
  useAction,
} from "../src/ui";
import { getProfile, saveProfile } from "../src/data/store";
import type { Profile } from "../src/domain";
export default function ProfilePage() {
  const q = useQuery(getProfile);
  return (
    <Page
      back
      title="Mi perfil"
      subtitle="Completa solo los datos que quieras conservar en este dispositivo."
    >
      <Load q={q}>{(p) => <Form initial={p} />}</Load>
    </Page>
  );
}
function Form({ initial }: { initial: Profile }) {
  const [p, set] = useState(initial),
    a = useAction();
  const fields = [
    ["name", "Nombre"],
    ["birth", "Fecha de nacimiento (AAAA-MM-DD)"],
    ["weight", "Peso (kg)"],
    ["height", "Altura (cm)"],
    ["gender", "Género (opcional)"],
    ["blood", "Tipo de sangre"],
    ["allergies", "Alergias (una por línea)"],
    ["conditions", "Condiciones médicas (una por línea)"],
    ["notes", "Información adicional"],
  ] as const;
  return (
    <Card>
      {fields.map(([k, label]) => (
        <Field
          key={k}
          label={label}
          value={p[k]}
          keyboardType={
            k === "weight" || k === "height" ? "decimal-pad" : "default"
          }
          multiline={["allergies", "conditions", "notes"].includes(k)}
          onChangeText={(v) => set({ ...p, [k]: v })}
        />
      ))}
      <Btn
        title="Guardar perfil"
        disabled={a.busy}
        onPress={() => a.act(() => saveProfile(p), "Perfil guardado.")}
      />
      <Notice text={a.message} />
    </Card>
  );
}
