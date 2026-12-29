import { useState } from "react";
import { View, Pressable, useWindowDimensions } from "react-native";
import {
  dayKey,
  dayDate,
  plusDays,
  prettyDay,
  type Dose,
  weekdayNames,
} from "../../src/domain";
import { extendAgenda, rows } from "../../src/data/store";
import {
  Btn,
  Label,
  Load,
  Page,
  useQuery,
  useColors,
  useApp,
} from "../../src/ui";
import { DoseCard } from "../../src/DoseCard";
export default function Calendar() {
  const [day, select] = useState(dayKey()),
    c = useColors(),
    { prefs } = useApp();
  const cols =
    useWindowDimensions().width < 345 || prefs.scale > 100 || prefs.large
      ? 4
      : 7;
  const month = day.slice(0, 7),
    first = month + "-01",
    next = dayDate(first);
  next.setMonth(next.getMonth() + 1);
  const end = plusDays(dayKey(next), -1);
  const q = useQuery(async () => {
    await extendAgenda(end);
    return rows<Dose>(
      "SELECT * FROM agenda WHERE at>=? AND at<? ORDER BY at",
      new Date(first + "T00:00:00").getTime(),
      new Date(dayKey(next) + "T00:00:00").getTime(),
    );
  }, month);
  const change = (n: number) => {
    const date = dayDate(first);
    date.setMonth(date.getMonth() + n);
    select(dayKey(date));
  };
  return (
    <Page title="Calendario">
      <Label bold size={22}>
        {dayDate(day).toLocaleDateString("es-CO", {
          month: "long",
          year: "numeric",
        })}
      </Label>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <Btn secondary title="Mes anterior" onPress={() => change(-1)} />
        <Btn secondary title="Mes siguiente" onPress={() => change(1)} />
        <Btn secondary title="Hoy" onPress={() => select(dayKey())} />
      </View>
      <Load q={q}>
        {(doses) => {
          const days = new Set(doses.map((d) => dayKey(new Date(d.at))));
          const selected = doses.filter((d) => dayKey(new Date(d.at)) === day);
          return (
            <>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {cols === 7 &&
                  Array.from({ length: dayDate(first).getDay() }, (_, i) => (
                    <View key={"pad" + i} style={{ width: "14.28%" }} />
                  ))}
                {Array.from({ length: dayDate(end).getDate() }, (_, i) => {
                  const key = plusDays(first, i),
                    active = key === day,
                    has = days.has(key);
                  return (
                    <Pressable
                      key={key}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={
                        prettyDay(key) + (has ? ", con dosis" : "")
                      }
                      onPress={() => select(key)}
                      style={{
                        width: cols === 7 ? "14.28%" : "25%",
                        minHeight: prefs.large ? 76 : 62,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: active ? c.blue : "white",
                        borderRadius: 8,
                      }}
                    >
                      <Label size={12} color={active ? "white" : c.muted}>
                        {weekdayNames[dayDate(key).getDay()]}
                      </Label>
                      <Label bold color={active ? "white" : c.nav}>
                        {i + 1}
                        {has ? "•" : ""}
                      </Label>
                    </Pressable>
                  );
                })}
              </View>
              <Label size={20} bold heading>
                {prettyDay(day)}
              </Label>
              {selected.length ? (
                selected.map((d) => <DoseCard key={d.id} dose={d} />)
              ) : (
                <Label>Sin dosis programadas para este día.</Label>
              )}
            </>
          );
        }}
      </Load>
    </Page>
  );
}
