import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { openHealthConnectSettings } from 'react-native-health-connect';

import { dayKey, lastDays, startOfDay } from '@/lib/dates';

import { DEFAULT_GOAL, loadDays, loadGoal, saveDays, saveGoal } from './db';
import { getHealthStatus, readDailySteps, requestStepsPermission, type HealthStatus } from './health';

const HISTORY_DAYS = 30;
const REFRESH_MS = 10_000;
const PROVIDER_URL = 'market://details?id=com.google.android.apps.healthdata';

export function useSteps() {
  const [status, setStatus] = useState<HealthStatus | 'loading'>('loading');
  const [byDay, setByDay] = useState<Record<string, number>>({});
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const since = dayKey(startOfDay(HISTORY_DAYS - 1));
    try {
      // Mostra o que está salvo antes de consultar o sistema.
      setByDay(await loadDays(since));
      setGoal(await loadGoal());

      const next = await getHealthStatus();
      setStatus(next);
      if (next === 'ready') {
        await saveDays(await readDailySteps(HISTORY_DAYS));
        setByDay(await loadDays(since));
      }
      setError(null);
    } catch (cause) {
      console.warn(cause);
      setError('Não foi possível atualizar os passos.');
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') refresh();
    }, REFRESH_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      subscription.remove();
    };
  }, [refresh]);

  const connect = useCallback(async () => {
    try {
      if (status === 'needs-update') {
        await Linking.openURL(PROVIDER_URL);
        return;
      }
      // Depois de recusas repetidas o Android não mostra mais o diálogo.
      if (!(await requestStepsPermission())) openHealthConnectSettings();
      await refresh();
    } catch (cause) {
      console.warn(cause);
      setError('Não foi possível abrir o Health Connect.');
    }
  }, [status, refresh]);

  const changeGoal = useCallback((delta: number) => {
    setGoal((current) => {
      const next = Math.min(40_000, Math.max(1000, current + delta));
      saveGoal(next).catch(console.warn);
      return next;
    });
  }, []);

  const week = lastDays(7).map((d) => ({ ...d, steps: byDay[d.key] ?? 0 }));

  return { status, error, goal, week, today: week[week.length - 1].steps, connect, changeGoal };
}
