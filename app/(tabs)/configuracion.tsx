import { localSnapshot } from "../../src/data/store";
import { useRouter } from "expo-router";
import {
  Page,
  Btn,
  Card,
  Label,
  Notice,
  useAction,
  confirmChange,
} from "../../src/ui";
export default function Settings() {
  const r = useRouter(),
    a = useAction();
  return (
    <Page title="Configuración">
      {(
        [
          ["Perfil", "/perfil"],
          ["Accesibilidad", "/accesibilidad"],
          ["Notificaciones", "/notificaciones"],
          ["Tratamientos y horarios", "/tratamientos"],
          ["Inventario", "/inventario"],
          ["Historial", "/historial"],
          ["Estadísticas", "/estadisticas"],
        ] as const
      ).map(([title, path]) => (
        <Btn key={path} secondary title={title} onPress={() => r.push(path)} />
      ))}
      <Card>
        <Label bold>Copia en este dispositivo</Label>
        <Label>
          Guarda el perfil, el historial y las existencias. Desinstalar la
          aplicación elimina también esta copia.
        </Label>
        <Btn
          secondary
          title="Guardar copia local"
          disabled={a.busy}
          onPress={() =>
            confirmChange(
              "Guardar copia",
              "La copia anterior se sustituirá por los datos actuales.",
              () => a.act(() => localSnapshot(false), "Copia local guardada."),
            )
          }
        />
        <Btn
          secondary
          title="Restaurar copia local"
          disabled={a.busy}
          onPress={() =>
            confirmChange(
              "Restaurar copia",
              "Se reemplazarán los datos actuales. Los registros posteriores a la copia se perderán.",
              () => a.act(() => localSnapshot(true), "Copia restaurada."),
            )
          }
        />
        <Notice text={a.message} />
      </Card>
    </Page>
  );
}
