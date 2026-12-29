import { Btn, Card, Label, Notice, useAction, useColors } from "./ui";
import { resolveDose } from "./data/store";
import {
  dayKey,
  localTime,
  prettyDay,
  quantityText,
  type Dose,
} from "./domain";
export function DoseCard({ dose }: { dose: Dose }) {
  const { act, busy, message } = useAction(),
    c = useColors();
  return (
    <Card tinted>
      <Label size={14} bold color={c.green}>
        {dose.status.toUpperCase()} · {prettyDay(dayKey(new Date(dose.at)))}
      </Label>
      <Label size={32} bold>
        {localTime(dose.reminder ?? dose.at)}
      </Label>
      <Label size={21} bold>
        {dose.name}
      </Label>
      <Label>
        {quantityText(dose.quantity)} {dose.unit}
        {dose.reminder ? " · Hora original " + localTime(dose.at) : ""}
      </Label>
      {dose.recorded ? (
        <Label>
          Registrada el {new Date(dose.recorded).toLocaleString("es-CO")}
        </Label>
      ) : dose.at <= Date.now() ? (
        <>
          <Btn
            title="Marcar como tomada"
            icon="checkmark-circle-outline"
            disabled={busy}
            onPress={() =>
              act(() => resolveDose(dose.id, "Tomada"), "Toma registrada.")
            }
          />
          <Btn
            secondary
            title="Posponer 15 minutos"
            icon="time-outline"
            disabled={busy}
            onPress={() =>
              act(() => resolveDose(dose.id, "Pospuesta"), "Aviso pospuesto.")
            }
          />
          <Btn
            secondary
            title="Registrar como omitida"
            disabled={busy}
            onPress={() =>
              act(() => resolveDose(dose.id, "Omitida"), "Omisión registrada.")
            }
          />
        </>
      ) : (
        <Label>Podrás registrar el resultado desde la hora programada.</Label>
      )}
      <Notice text={message} />
    </Card>
  );
}
