import type { Habit } from './habits';
import { parseTime } from './time';

export type Photo = { ext: string; data: string } | null;
export type Walk = { start: string; end: string; steps: number };

export type Backup = {
  app: 'forj';
  version: 1;
  exportedAt: string;
  habits: Habit[];
  entries: { habitId: string; day: string; value: number; note: string; photo: Photo }[];
  steps: { day: string; steps: number }[];
  walks: Walk[];
  profile: { name: string; heightCm: number; weightKg: number; avatar: Photo };
};

const fail = (): never => {
  throw new Error('Arquivo de backup inválido.');
};

const object = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : fail());
const list = (v: unknown) => (Array.isArray(v) ? v.map(object) : fail());
const text = (v: unknown) => (typeof v === 'string' ? v : fail());
const int = (v: unknown, min = 0) => (Number.isInteger(v) && (v as number) >= min ? (v as number) : fail());
const day = (v: unknown) => (/^\d{4}-\d{2}-\d{2}$/.test(text(v)) ? (v as string) : fail());
const instant = (v: unknown) => (Number.isNaN(Date.parse(text(v))) ? fail() : (v as string));

function photo(v: unknown): Photo {
  if (v === null || v === undefined) return null;
  const { ext, data } = object(v);
  // A extensão vira parte do nome do arquivo, então só as conhecidas passam.
  if (!/^\.(jpe?g|png|webp|heic)$/i.test(text(ext))) fail();
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text(data))) fail();
  return { ext: ext as string, data: data as string };
}

/** O arquivo vem de fora do app: tudo é conferido antes de apagar qualquer dado. */
export function parseBackup(json: string): Backup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    fail();
  }
  const root = object(parsed);
  if (root.app !== 'forj' || root.version !== 1) fail();
  const profile = object(root.profile);

  return {
    app: 'forj',
    version: 1,
    exportedAt: instant(root.exportedAt),
    habits: list(root.habits).map((h) => ({
      id: text(h.id),
      name: text(h.name),
      icon: text(h.icon),
      unit: text(h.unit),
      target: int(h.target, 1),
      daysPerWeek: int(h.daysPerWeek, 1),
      kind: h.kind === 'steps' || h.kind === 'manual' ? h.kind : fail(),
      reminder: h.reminder === '' || parseTime(text(h.reminder)) ? (h.reminder as string) : fail(),
    })),
    entries: list(root.entries).map((e) => ({
      habitId: text(e.habitId),
      day: day(e.day),
      value: int(e.value),
      note: text(e.note),
      photo: photo(e.photo),
    })),
    steps: list(root.steps).map((s) => ({ day: day(s.day), steps: int(s.steps) })),
    walks: list(root.walks).map((w) => ({ start: instant(w.start), end: instant(w.end), steps: int(w.steps) })),
    profile: {
      name: text(profile.name),
      heightCm: int(profile.heightCm, 1),
      weightKg: int(profile.weightKg, 1),
      avatar: photo(profile.avatar),
    },
  };
}
