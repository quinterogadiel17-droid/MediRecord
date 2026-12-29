import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import {
  Page,
  Card,
  Label,
  Btn,
  Notice,
  Load,
  useQuery,
  useAction,
} from "../src/ui";
import { rows, changeSchedule } from "../src/data/store";
import { type Schedule, weekdayNames } from "../src/domain";
import { ScheduleFields } from "../src/ScheduleFields";
export default function Schedules() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    a = useAction();
  const [previous, edit] = useState(""),
    [s, set] = useState<import("../src/data/store").ScheduleInput>({
      time: "08:00",
      weekdays: "0123456",
    });
  const q = useQuery(
    () =>
      rows<Schedule>(
        "SELECT s.*,t.start,t.end FROM schedules s JOIN treatments t ON t.id=s.treatment_id WHERE s.active=1 AND t.active=1 AND t.id=? ORDER BY time",
        id,
      ),
    id,
  );
  return (
    <Page back title="Horarios">
      <Load q={q}>
        {(list) => (
          <>
            {list.map((v) => (
              <Card key={v.id}>
                <Label bold size={22}>
                  {v.time}
                </Label>
                <Label>
                  {[...v.weekdays]
                    .sort()
                    .map((n) => weekdayNames[+n])
                    .join(" · ")}
                </Label>
                <Btn
                  secondary
                  title="Editar horario"
                  onPress={() => {
                    edit(v.id);
                    set({
                      time: v.time,
                      fixedZone: v.zone.startsWith("fixed:")
                        ? v.zone.slice(6)
                        : "",
                      weekdays: v.weekdays,
                    });
                  }}
                />
              </Card>
            ))}
            {list.length ? (
              <Card>
                <Label bold>
                  {previous ? "Cambiar horario futuro" : "Agregar otro horario"}
                </Label>
                <ScheduleFields
                  value={s}
                  onChange={set}
                  start={list[0].start}
                  end={list[0].end}
                />
                <Btn
                  title="Guardar horario"
                  disabled={a.busy}
                  onPress={() =>
                    a.act(async () => {
                      await changeSchedule(id, s, previous || undefined);
                      edit("");
                    })
                  }
                />
                {!!previous && (
                  <Btn
                    secondary
                    title="Cancelar edición"
                    onPress={() => edit("")}
                  />
                )}
                <Notice text={a.message} />
              </Card>
            ) : (
              <Label>Sin horarios activos para este tratamiento.</Label>
            )}
          </>
        )}
      </Load>
    </Page>
  );
}
