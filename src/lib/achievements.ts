import { bestStreak, isDone, type Habit, type Values } from './habits';

export type Achievement = {
  id: string;
  title: string;
  icon: 'footsteps' | 'flash' | 'flame' | 'stopwatch' | 'checkmark-done';
  value: number;
  target: number;
};

type Input = { steps: Values; habits: { habit: Habit; values: Values }[]; walks: number };

/** Calculadas na hora a partir do histórico, sem nada extra para guardar. */
export function achievements({ steps, habits, walks }: Input): Achievement[] {
  const days = Object.values(steps);
  const total = days.reduce((sum, value) => sum + value, 0);
  const bestDay = Math.max(0, ...days);
  const streak = Math.max(0, ...habits.map(({ habit, values }) => bestStreak(habit, values)));
  const completions = habits.reduce(
    (sum, { habit, values }) => sum + Object.values(values).filter((v) => isDone(habit, v)).length,
    0,
  );

  const group = (id: string, icon: Achievement['icon'], value: number, levels: [number, string][]) =>
    levels.map(([target, title]) => ({ id: `${id}-${target}`, title, icon, value: Math.min(value, target), target }));

  return [
    ...group('total', 'footsteps', total, [
      [10_000, 'Primeiros 10 mil passos'],
      [100_000, '100 mil passos'],
      [500_000, 'Meio milhão de passos'],
    ]),
    ...group('day', 'flash', bestDay, [
      [10_000, '10 mil num dia'],
      [20_000, '20 mil num dia'],
    ]),
    ...group('streak', 'flame', streak, [
      [3, '3 dias seguidos'],
      [7, 'Uma semana inteira'],
      [30, 'Um mês sem falhar'],
    ]),
    ...group('walks', 'stopwatch', walks, [
      [1, 'Primeira caminhada'],
      [10, '10 caminhadas'],
    ]),
    ...group('done', 'checkmark-done', completions, [
      [10, '10 metas cumpridas'],
      [100, '100 metas cumpridas'],
    ]),
  ];
}
