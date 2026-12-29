import { dayKey } from './dates';

export type Habit = {
  id: string;
  name: string;
  icon: string;
  unit: string;
  target: number;
  daysPerWeek: number;
  /** 'steps' é preenchido pelo Health Connect; 'manual', pelo usuário. */
  kind: 'steps' | 'manual';
  /** Horário do lembrete diário (HH:MM) ou vazio. */
  reminder: string;
};

export type Entry = { value: number; note: string; photo: string };

/** dia (AAAA-MM-DD) → valor registrado */
export type Values = Record<string, number>;

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Domingo da semana de `date`. */
const startOfWeek = (date: Date) => addDays(date, -date.getDay());

export const isDone = (habit: Habit, value = 0) => value >= habit.target;

/** Dias seguidos concluídos. Hoje ainda em aberto não quebra a sequência. */
export function streak(habit: Habit, values: Values, today = new Date()): number {
  let date = isDone(habit, values[dayKey(today)]) ? today : addDays(today, -1);
  let count = 0;
  while (isDone(habit, values[dayKey(date)])) {
    count += 1;
    date = addDays(date, -1);
  }
  return count;
}

export function bestStreak(habit: Habit, values: Values): number {
  const done = Object.keys(values)
    .filter((key) => isDone(habit, values[key]))
    .sort();
  let best = 0;
  let run = 0;
  let previous = '';
  for (const key of done) {
    const [y, m, d] = key.split('-').map(Number);
    run = dayKey(new Date(y, m - 1, d - 1)) === previous ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }
  return best;
}

/** Dias concluídos na semana atual e o quanto isso representa da meta semanal. */
export function weekProgress(habit: Habit, values: Values, today = new Date()) {
  const sunday = startOfWeek(today);
  let done = 0;
  for (let i = 0; i <= today.getDay(); i++) {
    if (isDone(habit, values[dayKey(addDays(sunday, i))])) done += 1;
  }
  return { done, percent: Math.min(100, Math.round((done / habit.daysPerWeek) * 100)) };
}

export type Cell = { key: string; level: 'empty' | 'partial' | 'done' | 'future' };

/** Colunas = semanas (a última é a atual), linhas = domingo a sábado. */
export function heatmap(habit: Habit, values: Values, weeks: number, today = new Date()): Cell[][] {
  const first = addDays(startOfWeek(today), -7 * (weeks - 1));
  const todayKey = dayKey(today);
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const key = dayKey(addDays(first, week * 7 + weekday));
      const value = values[key] ?? 0;
      const level = key > todayKey ? 'future' : isDone(habit, value) ? 'done' : value > 0 ? 'partial' : 'empty';
      return { key, level } as Cell;
    }),
  );
}

/** Semanas do mês (0 = janeiro), com `null` nos espaços de outros meses. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const offset = new Date(year, month, 1).getDay();
  const length = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, i) =>
    i < offset || i >= offset + length ? null : dayKey(new Date(year, month, i - offset + 1)),
  );
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Quanto o botão "+" soma em hábitos com quantidade. */
export const stepSize = (target: number) => (target >= 20 ? Math.round(target / 6) : 1);

/** Estimativas a partir de altura (passada) e peso; são aproximações. */
export function estimate(steps: number, heightCm: number, weightKg: number) {
  const km = (steps * heightCm * 0.415) / 100_000;
  return { km, kcal: Math.round(km * weightKg * 0.7) };
}
