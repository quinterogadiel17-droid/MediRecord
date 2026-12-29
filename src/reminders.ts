import * as N from "expo-notifications";
import { rows } from "./data/store";
import type { Prefs } from "./domain";

N.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
const channelId = "medirecord-local";
export async function requestReminders() {
  await N.setNotificationChannelAsync(channelId, {
    name: "Recordatorios",
    importance: N.AndroidImportance.DEFAULT,
    lockscreenVisibility: N.AndroidNotificationVisibility.PRIVATE,
  });
  return (await N.requestPermissionsAsync()).granted;
}
let serial = Promise.resolve();
export function reconcile() {
  const task = serial.then(async () => {
    const [p] = await rows<Prefs>("SELECT * FROM preferences");
    const enabled = p.reminders && (await N.getPermissionsAsync()).granted;
    const desired = enabled
      ? await rows<{ id: string; due: number }>(
          "SELECT id,coalesce(reminder,at) AS due FROM agenda WHERE recorded IS NULL AND due>? ORDER BY due LIMIT 60",
          Date.now(),
        )
      : [];
    const planned = new Map(desired.map((d) => ["mr-" + d.id, d.due]));
    for (const item of await N.getAllScheduledNotificationsAsync()) {
      if (!item.identifier.startsWith("mr-")) continue;
      if (
        planned.has(item.identifier) &&
        planned.get(item.identifier) === item.content.data?.due
      )
        planned.delete(item.identifier);
      else await N.cancelScheduledNotificationAsync(item.identifier);
    }
    for (const [identifier, due] of planned) {
      if (due <= Date.now()) continue;
      await N.scheduleNotificationAsync({
        identifier,
        content: {
          title: "MediRecord",
          body: "Tienes un recordatorio pendiente.",
          data: { due },
        },
        trigger: {
          type: N.SchedulableTriggerInputTypes.DATE,
          date: new Date(due),
          channelId,
        },
      });
    }
  });
  serial = task.catch(() => {});
  return task;
}
