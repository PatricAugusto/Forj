import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

export const DEFAULT_GOAL = 8000;

let database: Promise<SQLiteDatabase> | null = null;

function getDb() {
  database ??= openDatabaseAsync('forj.db').then(async (db) => {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS daily_steps (day TEXT PRIMARY KEY, steps INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    `);
    return db;
  });
  return database;
}

export async function saveDays(days: { day: string; steps: number }[]) {
  const db = await getDb();
  for (const { day, steps } of days) {
    await db.runAsync(
      'INSERT INTO daily_steps (day, steps) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET steps = excluded.steps',
      day,
      steps,
    );
  }
}

export async function loadDays(since: string): Promise<Record<string, number>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ day: string; steps: number }>(
    'SELECT day, steps FROM daily_steps WHERE day >= ?',
    since,
  );
  return Object.fromEntries(rows.map((row) => [row.day, row.steps]));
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

export const loadGoal = async () => Number((await getSetting('goal')) ?? DEFAULT_GOAL);
export const saveGoal = (goal: number) => setSetting('goal', String(goal));

export const loadOnboarded = async () => (await getSetting('onboarded')) === '1';
export const saveOnboarded = () => setSetting('onboarded', '1');

/** Último dia em que a meta batida já foi comemorada. */
export const loadCelebratedDay = () => getSetting('celebrated');
export const saveCelebratedDay = (day: string) => setSetting('celebrated', day);
