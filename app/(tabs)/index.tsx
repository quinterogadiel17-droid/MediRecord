import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import {
  Page,
  Load,
  Card,
  Label,
  Btn,
  useQuery,
  useColors,
} from "../../src/ui";
import { rows } from "../../src/data/store";
import { DoseCard } from "../../src/DoseCard";
import {
  expiryStatus,
  quantityText,
  type Dose,
  type Medicine,
} from "../../src/domain";
export default function Home() {
  const router = useRouter(),
    c = useColors();
  const q = useQuery(async () => {
    const [[p], next, meds] = await Promise.all([
      rows<{ name: string }>("SELECT name FROM profile"),
      rows<Dose>(
        "SELECT * FROM agenda WHERE recorded IS NULL ORDER BY coalesce(reminder,at) LIMIT 1",
      ),
      rows<Medicine>("SELECT * FROM stock ORDER BY name"),
    ]);
    return { p, next: next[0], meds };
  });
  return (
    <Page title="MediRecord">
      <Load q={q}>
        {({ p, next, meds }) => (
          <>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <Ionicons accessible={false} importantForAccessibility="no" name="medkit" size={30} color={c.green} />
              <Label size={23} bold>
                {p.name ? "Hola, " + p.name : "Hola"}
              </Label>
            </View>
            <Label size={19} bold heading>
              Próxima dosis
            </Label>
            {next ? (
              <DoseCard dose={next} />
            ) : (
              <Card tinted>
                <Label size={20} bold>
                  Tu agenda está al día
                </Label>
                <Label>
                  Las dosis aparecerán al registrar un tratamiento con horario.
                </Label>
                <Btn
                  title={
                    meds.length ? "Ver tratamientos" : "Agregar medicamento"
                  }
                  onPress={() =>
                    router.push(meds.length ? "/tratamientos" : "/medicamento")
                  }
                />
              </Card>
            )}
            <Label size={19} bold heading>
              Alertas
            </Label>
            {meds.some(
              (m) => m.balance <= m.threshold || expiryStatus(m.expiry),
            ) ? (
              meds
                .filter(
                  (m) => m.balance <= m.threshold || expiryStatus(m.expiry),
                )
                .map((m) => (
                  <Card key={m.id}>
                    <Label bold>{m.name}</Label>
                    {m.balance <= m.threshold && (
                      <Label>
                        ⚠ Existencias bajas · {quantityText(m.balance)}{" "}
                        {m.unit}
                      </Label>
                    )}
                    {!!expiryStatus(m.expiry) && (
                      <Label>
                        ⚠ {expiryStatus(m.expiry)} · {m.expiry}
                      </Label>
                    )}
                    <Btn
                      secondary
                      title="Consultar detalle"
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
              <Label color={c.muted}>
                Sin alertas de inventario ni vencimiento.
              </Label>
            )}
            <Btn
              secondary
              title="Historial"
              icon="list-outline"
              onPress={() => router.push("/historial")}
            />
            <Btn
              secondary
              title="Estadísticas"
              icon="stats-chart-outline"
              onPress={() => router.push("/estadisticas")}
            />
          </>
        )}
      </Load>
    </Page>
  );
}
