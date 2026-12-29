import * as Notifications from 'expo-notifications';

import type { Habit } from '@/lib/habits';
import { parseTime } from '@/lib/time';

const CHANNEL = 'reminders';

// Mostra o lembrete mesmo com o app aberto.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const createChannel = () =>
  Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Lembretes de hábitos',
    // Falso positivo: o enum é reexportado por `export *` e o resolver não o enxerga.
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.DEFAULT,
  });

export async function requestReminderPermission(): Promise<boolean> {
  // No Android 13+ o canal precisa existir antes do pedido de permissão.
  await createChannel();
  return (await Notifications.requestPermissionsAsync()).granted;
}

let queue: Promise<void> = Promise.resolve();

/** Refaz todos os agendamentos; em fila para duas chamadas não duplicarem avisos. */
export function syncReminders(habits: Habit[]): Promise<void> {
  queue = queue
    .catch(() => {})
    .then(async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await createChannel();
      for (const habit of habits) {
        const time = parseTime(habit.reminder);
        if (!time) continue;
        await Notifications.scheduleNotificationAsync({
          identifier: `habit-${habit.id}`,
          content: { title: habit.name, body: `Hora de cuidar da sua meta: ${habit.target} ${habit.unit}.` },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, channelId: CHANNEL, ...time },
        });
      }
    });
  return queue;
}
