import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  dayKey,
  quantityText,
  type Treatment,
  type Medicine,
} from "../src/domain";
import { rows, createTreatment, endTreatment } from "../src/data/store";
import {
  Page,
  Card,
  Label,
  Field,
  Btn,
  Notice,
  Load,
  useQuery,
  useAction,
  confirmChange,
} from "../src/ui";
import { EditTreatment } from "../src/EditTreatment";
import { ScheduleFields } from "../src/ScheduleFields";
export default function Treatments() {
  const { id } = useLocalSearchParams<{ id?: string }>(),
    r = useRouter(),
    a = useAction();
  const [amount, qty] = useState(""),
    [start, from] = useState(dayKey()),
    [end, to] = useState(""),
    [s, schedule] = useState({ time: "08:00", weekdays: "0123456" });
  const q = useQuery(async () => ({
    meds: await rows<Medicine>("SELECT * FROM stock ORDER BY name"),
    tx: await rows<Treatment>(
      "SELECT t.*,m.name,m.unit FROM treatments t JOIN medicines m ON t.medicine_id=m.id ORDER BY t.start DESC",
    ),
  }));
  return (
    <Page back title="Tratamientos">
      <Load q={q}>
        {({ meds, tx }) => {
          const m = meds.find((v) => v.id === id);
          return (
            <>
              {tx
                .filter((t) => !id || t.medicine_id === id)
                .map((t) => (
                  <Card key={t.id}>
                    <Label bold size={20}>
                      {t.name}
                    </Label>
                    <Label>
                      {quantityText(t.quantity)} {t.unit} por dosis · {t.start}{" "}
                      al {t.end || "fin del tratamiento"}
                    </Label>
                    <Label>
                      {!t.active || (t.end && t.end < dayKey())
                        ? "Finalizado"
                        : t.start > dayKey()
                          ? "Programado"
                          : "Activo"}
                    </Label>
                    {!!t.active && (
                      <>
                        <Btn
                          secondary
                          title="Ver o cambiar horarios"
                          onPress={() =>
                            r.push({
                              pathname: "/horarios",
                              params: { id: t.id },
                            })
                          }
                        />
                        <EditTreatment treatment={t} />
                        <Btn
                          secondary
                          title="Finalizar tratamiento"
                          disabled={a.busy}
                          onPress={() =>
                            confirmChange(
                              "Finalizar tratamiento",
                              "Se retirarán las dosis futuras. Se conservarán las dosis pasadas y el historial.",
                              () =>
                                a.act(
                                  () => endTreatment(t.id),
                                  "Tratamiento finalizado.",
                                ),
                            )
                          }
                        />
                      </>
                    )}
                  </Card>
                ))}
              <Notice text={a.message} />
              <Label size={20} bold heading>
                Nuevo tratamiento
              </Label>
              {m ? (
                <Card>
                  <Label bold>{m.name}</Label>
                  <Field
                    label={"Cantidad por dosis (" + m.unit + ")"}
                    keyboardType="decimal-pad"
                    value={amount}
                    onChangeText={qty}
                  />
                  <Field
                    label="Inicio (AAAA-MM-DD)"
                    value={start}
                    onChangeText={from}
                  />
                  <Field
                    label="Fin (opcional, AAAA-MM-DD)"
                    value={end}
                    onChangeText={to}
                  />
                  <ScheduleFields
                    value={s}
                    onChange={schedule}
                    start={start}
                    end={end}
                  />
                  <Btn
                    title="Guardar tratamiento"
                    disabled={a.busy}
                    onPress={() =>
                      a.act(async () => {
                        const key = await createTreatment(
                          m.id,
                          amount,
                          start,
                          end,
                          s,
                        );
                        qty("");
                        r.push({ pathname: "/horarios", params: { id: key } });
                      })
                    }
                  />
                  <Notice text={a.message} />
                </Card>
              ) : meds.length ? (
                <>
                  <Label>Selecciona un medicamento</Label>
                  {meds.map((item) => (
                    <Btn
                      key={item.id}
                      secondary
                      title={item.name}
                      onPress={() =>
                        r.push({
                          pathname: "/tratamientos",
                          params: { id: item.id },
                        })
                      }
                    />
                  ))}
                </>
              ) : (
                <Btn
                  title="Agregar primer medicamento"
                  onPress={() => r.push("/medicamento")}
                />
              )}
            </>
          );
        }}
      </Load>
    </Page>
  );
}
