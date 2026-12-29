import { Linking } from "react-native";
import * as N from "expo-notifications";
import {
  Page,
  Card,
  Label,
  Btn,
  Load,
  Notice,
  useQuery,
  useAction,
  useApp,
} from "../src/ui";
import { reconcile, requestReminders } from "../src/reminders";
import { setPreference } from "../src/data/store";
import { requireValue } from "../src/domain";
export default function Notifications() {
  const a = useAction(),
    { prefs } = useApp();
  const q = useQuery(async () => {
    await reconcile();
    const permission = await N.getPermissionsAsync();
    const pending = (await N.getAllScheduledNotificationsAsync()).filter((v) =>
      v.identifier.startsWith("mr-"),
    );
    const due = Math.min(...pending.map((v) => Number(v.content.data?.due)));
    return { permission, due, count: pending.length };
  });
  return (
    <Page back title="Notificaciones">
      <Card>
        <Load q={q}>
          {(v) => (
            <>
              <Label>
                Permiso de Android ·{" "}
                {v.permission.granted
                  ? "Concedido"
                  : v.permission.status === "denied"
                    ? "Denegado"
                    : "Por solicitar"}
              </Label>
              <Label>Avisos programados · {v.count}</Label>
              {Number.isFinite(v.due) && (
                <Label>
                  Próximo aviso · {new Date(v.due).toLocaleString("es-CO")}
                </Label>
              )}
            </>
          )}
        </Load>
        <Btn
          title={
            prefs.reminders
              ? "Desactivar recordatorios"
              : "Activar recordatorios"
          }
          disabled={a.busy}
          onPress={() =>
            a.act(async () => {
              if (!prefs.reminders) {
                const granted = await requestReminders();
                requireValue(
                  granted,
                  "Android no concedió el permiso. Puedes revisarlo en los ajustes.",
                );
              }
              await setPreference("reminders", prefs.reminders ? 0 : 1);
              await reconcile();
            })
          }
        />
        <Btn
          secondary
          title="Revisar programación"
          disabled={a.busy}
          onPress={() => a.act(reconcile, "Programación revisada.")}
        />
        <Btn
          secondary
          title="Abrir ajustes de Android"
          onPress={() => a.act(() => Linking.openSettings(), "")}
        />
        <Notice text={a.message} />
      </Card>
      <Label>
        Se preparan los siguientes 60 avisos disponibles. Abre la aplicación
        periódicamente para ampliar la agenda. Android puede retrasar los avisos
        por ahorro de batería.
      </Label>
    </Page>
  );
}
