import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { Walk } from '@/lib/backup';
import type { Entry, Habit } from '@/lib/habits';

export const WALK_ID = 'walk';

export type Profile = { name: string; avatar: string; heightCm: number; weightKg: number };

export const DEFAULT_PROFILE: Profile = { name: '', avatar: '', heightCm: 170, weightKg: 70 };

let database: Promise<SQLiteDatabase> | null = null;

function getDb() {
  database ??= openDatabaseAsync('forj.db').then(async (db) => {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS daily_steps (day TEXT PRIMARY KEY, steps INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL, unit TEXT NOT NULL,
        target INTEGER NOT NULL, days_per_week INTEGER NOT NULL, kind TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS entries (
        habit_id TEXT NOT NULL, day TEXT NOT NULL, value INTEGER NOT NULL DEFAULT 0,
        note TEXT NOT NULL DEFAULT '', photo TEXT NOT NULL DEFAULT '',
        PRIMARY KEY (habit_id, day)
      );
      CREATE TABLE IF NOT EXISTS walks (start TEXT PRIMARY KEY, "end" TEXT NOT NULL, steps INTEGER NOT NULL);
    `);
    const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(habits)');
    if (!columns.some((c) => c.name === 'reminder')) {
      await db.execAsync("ALTER TABLE habits ADD COLUMN reminder TEXT NOT NULL DEFAULT ''");
    }
    // A meta de passos da primeira versão vira a meta do hábito "Caminhada".
    await db.runAsync(
      `INSERT OR IGNORE INTO habits (id, name, icon, unit, target, days_per_week, kind)
       VALUES (?, 'Caminhada', 'walk', 'passos',
               COALESCE((SELECT CAST(value AS INTEGER) FROM settings WHERE key = 'goal'), 8000), 7, 'steps')`,
      WALK_ID,
    );
    return db;
  });
  return database;
}

export async function saveSteps(days: { day: string; steps: number }[]) {
  const db = await getDb();
  for (const { day, steps } of days) {
    await db.runAsync(
      'INSERT INTO daily_steps (day, steps) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET steps = excluded.steps',
      day,
      steps,
    );
  }
}

export async function loadSteps(): Promise<Record<string, number>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ day: string; steps: number }>('SELECT day, steps FROM daily_steps');
  return Object.fromEntries(rows.map((row) => [row.day, row.steps]));
}

export async function loadHabits(): Promise<Habit[]> {
  const db = await getDb();
  return db.getAllAsync<Habit>(
    'SELECT id, name, icon, unit, target, days_per_week AS daysPerWeek, kind, reminder FROM habits ORDER BY rowid',
  );
}

export async function saveHabit(habit: Habit) {
  const db = await getDb();
  // ON CONFLICT mantém o rowid, e com ele a ordem da lista.
  await db.runAsync(
    `INSERT INTO habits (id, name, icon, unit, target, days_per_week, kind, reminder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, icon = excluded.icon, unit = excluded.unit,
       target = excluded.target, days_per_week = excluded.days_per_week, reminder = excluded.reminder`,
    habit.id,
    habit.name,
    habit.icon,
    habit.unit,
    habit.target,
    habit.daysPerWeek,
    habit.kind,
    habit.reminder,
  );
}

export async function deleteHabit(id: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM entries WHERE habit_id = ?', id);
  await db.runAsync('DELETE FROM habits WHERE id = ?', id);
}

/** habitId → dia → registro */
export async function loadEntries(): Promise<Record<string, Record<string, Entry>>> {
  const db = await getDb();
  const rows = await db.getAllAsync<Entry & { habit_id: string; day: string }>('SELECT * FROM entries');
  const result: Record<string, Record<string, Entry>> = {};
  for (const { habit_id, day, value, note, photo } of rows) {
    (result[habit_id] ??= {})[day] = { value, note, photo };
  }
  return result;
}

export async function saveEntry(habitId: string, day: string, patch: Partial<Entry>) {
  const db = await getDb();
  await db.runAsync('INSERT OR IGNORE INTO entries (habit_id, day) VALUES (?, ?)', habitId, day);
  for (const column of ['value', 'note', 'photo'] as const) {
    const value = patch[column];
    if (value !== undefined) {
      await db.runAsync(`UPDATE entries SET ${column} = ? WHERE habit_id = ? AND day = ?`, value, habitId, day);
    }
  }
}

async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row?.value ?? null;
}

async function setSetting(key: string, value: string) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
}

export async function loadProfile(): Promise<Profile> {
  const saved = await getSetting('profile');
  return { ...DEFAULT_PROFILE, ...(saved ? JSON.parse(saved) : {}) };
}
export const saveProfile = (profile: Profile) => setSetting('profile', JSON.stringify(profile));

export const loadOnboarded = async () => (await getSetting('onboarded')) === '1';
export const saveOnboarded = () => setSetting('onboarded', '1');

/** Último dia em que a meta de passos já foi comemorada. */
export const loadCelebratedDay = () => getSetting('celebrated');
export const saveCelebratedDay = (day: string) => setSetting('celebrated', day);

/** Início da caminhada em andamento (ISO) ou null. */
export const loadWalkStart = async () => (await getSetting('walkStart')) || null;
export const saveWalkStart = (start: string | null) => setSetting('walkStart', start ?? '');

export async function loadWalks(): Promise<Walk[]> {
  const db = await getDb();
  return db.getAllAsync<Walk>('SELECT start, "end", steps FROM walks ORDER BY start DESC');
}

export async function saveWalk({ start, end, steps }: Walk) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO walks (start, "end", steps) VALUES (?, ?, ?)', start, end, steps);
}

export async function deleteWalk(start: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM walks WHERE start = ?', start);
}

type RestoreData = {
  habits: Habit[];
  entries: (Entry & { habitId: string; day: string })[];
  steps: { day: string; steps: number }[];
  walks: Walk[];
  profile: Profile;
};

/** Substitui todos os dados numa transação: ou entra tudo, ou nada muda. */
export async function replaceAll({ habits, entries, steps, walks, profile }: RestoreData) {
  const db = await getDb();
  await db.withExclusiveTransactionAsync(async (tx) => {
    await tx.execAsync('DELETE FROM habits; DELETE FROM entries; DELETE FROM daily_steps; DELETE FROM walks;');
    for (const h of habits) {
      await tx.runAsync(
        'INSERT INTO habits (id, name, icon, unit, target, days_per_week, kind, reminder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        h.id, h.name, h.icon, h.unit, h.target, h.daysPerWeek, h.kind, h.reminder,
      );
    }
    for (const e of entries) {
      await tx.runAsync(
        'INSERT INTO entries (habit_id, day, value, note, photo) VALUES (?, ?, ?, ?, ?)',
        e.habitId, e.day, e.value, e.note, e.photo,
      );
    }
    for (const s of steps) await tx.runAsync('INSERT INTO daily_steps (day, steps) VALUES (?, ?)', s.day, s.steps);
    for (const w of walks) {
      await tx.runAsync('INSERT INTO walks (start, "end", steps) VALUES (?, ?, ?)', w.start, w.end, w.steps);
    }
    // A caminhada automática precisa existir mesmo que o arquivo não a traga.
    await tx.runAsync(
      "INSERT OR IGNORE INTO habits (id, name, icon, unit, target, days_per_week, kind) VALUES (?, 'Caminhada', 'walk', 'passos', 8000, 7, 'steps')",
      WALK_ID,
    );
    await tx.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('profile', ?)", JSON.stringify(profile));
  });
}
