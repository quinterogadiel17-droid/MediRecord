import { View, Pressable } from "react-native";
import { Field, Label, useColors, useApp } from "./ui";
import { dayKey, dayDate, plusDays, prettyDay, weekdayNames } from "./domain";
import { occurrenceTime } from "./timezone";
import type { ScheduleInput } from "./data/store";
export function ScheduleFields({
  value,
  onChange,
  start = dayKey(),
  end = "",
}: {
  value: ScheduleInput;
  onChange: (s: ScheduleInput) => void;
  start?: string;
  end?: string;
}) {
  const c = useColors(),
    { prefs } = useApp();
  let preview = "";
  try {
    const first = start > dayKey() ? start : dayKey();
    dayDate(first);
    for (let i = 0; i < 8; i++) {
      const key = plusDays(first, i);
      if (end && key > end) break;
      if (
        value.weekdays.includes(String(dayDate(key).getDay())) &&
        occurrenceTime(key, value.time, value.fixedZone) > Date.now()
      ) {
        preview = prettyDay(key) + " · " + value.time;
        break;
      }
    }
  } catch {}
  return (
    <>
      <Field
        label="Hora local (HH:MM)"
        value={value.time}
        onChangeText={(time) => onChange({ ...value, time })}
      />
      <Label bold>Días de la semana</Label>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5 }}>
        {weekdayNames.map((s, i) => {
          const selected = value.weekdays.includes(String(i));
          return (
            <Pressable
              key={s}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={
                [
                  "Domingo",
                  "Lunes",
                  "Martes",
                  "Miércoles",
                  "Jueves",
                  "Viernes",
                  "Sábado",
                ][i]
              }
              style={{
                padding: 10,
                minWidth: 48,
                minHeight: prefs.large ? 60 : 48,
                justifyContent: "center",
                backgroundColor: selected ? c.blue : "white",
                borderColor: c.line,
                borderWidth: 1,
                borderRadius: 10,
              }}
              onPress={() =>
                onChange({
                  ...value,
                  weekdays: selected
                    ? value.weekdays.replace(String(i), "")
                    : value.weekdays + i,
                })
              }
            >
              <Label bold color={selected ? "white" : c.nav}>
                {s}
              </Label>
            </Pressable>
          );
        })}
      </View>
      <Label>
        Zona del dispositivo ·{" "}
        {Intl.DateTimeFormat().resolvedOptions().timeZone}
      </Label>
      <Field
        label="Zona fija (opcional)"
        placeholder="America/Bogota"
        autoCapitalize="none"
        value={value.fixedZone ?? ""}
        onChangeText={(fixedZone) => onChange({ ...value, fixedZone })}
      />
      {!!preview && <Label>Próximo horario · {preview}</Label>}
    </>
  );
}
