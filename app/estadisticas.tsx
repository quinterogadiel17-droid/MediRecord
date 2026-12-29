import { useRouter } from "expo-router";
import { Page, Label, Card, Btn, Load, useQuery } from "../src/ui";
import { statistics } from "../src/data/statistics";
export default function Stats() {
  const r = useRouter(),
    q = useQuery(() => statistics());
  return (
    <Page
      back
      title="Estadísticas"
      subtitle="Cumplimiento sobre las dosis cuya hora programada ya pasó."
    >
      <Load q={q}>
        {(groups) =>
          groups.map((g) => (
            <Card key={g.title}>
              <Label bold>{g.title}</Label>
              <Label bold size={32}>
                {g.percent !== null
                  ? g.percent + " %"
                  : "Sin dosis en el período"}
              </Label>
              <Label>
                Tomadas · {g.t} Omitidas · {g.o}
              </Label>
              <Label>Pendientes o pospuestas · {g.n - g.t - g.o}</Label>
              <Label>Total registrado · {g.t + g.o}</Label>
            </Card>
          ))
        }
      </Load>
      <Btn
        secondary
        title="Consultar historial"
        onPress={() => r.push("/historial")}
      />
    </Page>
  );
}
