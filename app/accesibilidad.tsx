import { Page, Card, Label, Btn, Notice, useAction, useApp } from "../src/ui";
import { setPreference } from "../src/data/store";
export default function Accessibility() {
  const { prefs } = useApp(),
    a = useAction();
  return (
    <Page back title="Accesibilidad">
      <Card>
        <Btn
          secondary
          disabled={a.busy}
          title={"Tamaño del texto · " + prefs.scale + " %"}
          onPress={() =>
            a.act(() =>
              setPreference(
                "scale",
                prefs.scale === 140 ? 100 : prefs.scale + 20,
              ),
            )
          }
        />
        {(
          [
            ["contrast", "Alto contraste"],
            ["palette", "Paleta alternativa para daltonismo"],
            ["large", "Botones grandes"],
          ] as const
        ).map(([k, label]) => (
          <Btn
            key={k}
            disabled={a.busy}
            secondary
            title={label + " · " + (prefs[k] ? "Activado" : "Desactivado")}
            onPress={() => a.act(() => setPreference(k, prefs[k] ? 0 : 1))}
          />
        ))}
      </Card>
      <Card tinted>
        <Label bold size={20}>
          Vista previa
        </Label>
        <Label>✓ Tomada</Label>
        <Label>◷ Pendiente</Label>
      </Card>
      <Notice text={a.message} />
    </Page>
  );
}
