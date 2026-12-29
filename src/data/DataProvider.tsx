import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState, Linking } from 'react-native';
import { openHealthConnectSettings } from 'react-native-health-connect';

import { dayKey } from '@/lib/dates';
import type { Walk } from '@/lib/backup';
import type { Entry, Habit, Values } from '@/lib/habits';

import * as db from './db';
import { getHealthStatus, readDailySteps, requestStepsPermission, type HealthStatus } from './health';
import { removePhoto } from './photos';
import { syncReminders } from './reminders';

const HISTORY_DAYS = 30;
const REFRESH_MS = 10_000;
const PROVIDER_URL = 'market://details?id=com.google.android.apps.healthdata';

type State = {
  habits: Habit[];
  entries: Record<string, Record<string, Entry>>;
  steps: Values;
  profile: db.Profile;
  walks: Walk[];
  walkStart: string | null;
  onboarded: boolean | null;
};

const EMPTY: State = { habits: [], entries: {}, steps: {}, profile: db.DEFAULT_PROFILE, walks: [], walkStart: null, onboarded: null };

async function readState(): Promise<State> {
  const [habits, entries, steps, profile, onboarded, walks, walkStart] = await Promise.all([
    db.loadHabits(),
    db.loadEntries(),
    db.loadSteps(),
    db.loadProfile(),
    db.loadOnboarded(),
    db.loadWalks(),
    db.loadWalkStart(),
  ]);
  return { habits, entries, steps, profile, onboarded, walks, walkStart };
}

/** Vibra uma única vez no dia em que a meta de passos é batida. */
async function celebrate({ habits, steps }: State) {
  const today = dayKey(new Date());
  const walk = habits.find((h) => h.id === db.WALK_ID);
  if (!walk || (steps[today] ?? 0) < walk.target || (await db.loadCelebratedDay()) === today) return;
  await db.saveCelebratedDay(today);
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

function useDataStore() {
  const [state, setState] = useState<State>(EMPTY);
  const [status, setStatus] = useState<HealthStatus | 'loading'>('loading');
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => setState(await readState()), []);

  const refresh = useCallback(async () => {
    try {
      // Mostra o que está salvo antes de consultar o sistema.
      await reload();
      const next = await getHealthStatus();
      setStatus(next);
      if (next === 'ready') {
        await db.saveSteps(await readDailySteps(HISTORY_DAYS));
        const fresh = await readState();
        setState(fresh);
        await celebrate(fresh);
      }
      setError(null);
    } catch (cause) {
      console.warn(cause);
      setError('Não foi possível atualizar os dados.');
    }
  }, [reload]);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') refresh();
    }, REFRESH_MS);
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') refresh();
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      subscription.remove();
    };
  }, [refresh]);

  const actions = useMemo(() => {
    const run = async (work: () => Promise<unknown>) => {
      try {
        await work();
        await reload();
      } catch (cause) {
        console.warn(cause);
        setError('Não foi possível salvar.');
      }
    };
    return {
      saveEntry: (habitId: string, day: string, patch: Partial<Entry>) => run(() => db.saveEntry(habitId, day, patch)),
      saveHabit: (habit: Habit) =>
        run(async () => {
          await db.saveHabit(habit);
          await syncReminders(await db.loadHabits());
        }),
      startWalk: () => run(() => db.saveWalkStart(new Date().toISOString())),
      finishWalk: (walk: Walk) =>
        run(async () => {
          await db.saveWalk(walk);
          await db.saveWalkStart(null);
        }),
      updateWalk: (walk: Walk) => run(() => db.saveWalk(walk)),
      deleteWalk: (start: string) => run(() => db.deleteWalk(start)),
      saveProfile: (profile: db.Profile) => run(() => db.saveProfile(profile)),
      finishOnboarding: () => run(db.saveOnboarded),
      deleteHabit: (id: string) =>
        run(async () => {
          const entries = (await db.loadEntries())[id] ?? {};
          await db.deleteHabit(id);
          await syncReminders(await db.loadHabits());
          Object.values(entries).forEach((entry) => removePhoto(entry.photo));
        }),
    };
  }, [reload]);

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

  /** Valores por dia de um hábito, venham dos passos ou de registros manuais. */
  const valuesOf = useCallback(
    (habit: Habit): Values =>
      habit.kind === 'steps'
        ? state.steps
        : Object.fromEntries(Object.entries(state.entries[habit.id] ?? {}).map(([day, e]) => [day, e.value])),
    [state.steps, state.entries],
  );

  return { ...state, ...actions, status, error, connect, reload, valuesOf };
}

const DataContext = createContext<ReturnType<typeof useDataStore> | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const store = useDataStore();
  return <DataContext.Provider value={store}>{children}</DataContext.Provider>;
}

export function useData() {
  const store = useContext(DataContext);
  if (!store) throw new Error('useData precisa estar dentro de DataProvider');
  return store;
}
