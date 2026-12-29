import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { parseBackup, type Backup, type Photo } from '@/lib/backup';
import { dayKey } from '@/lib/dates';

import * as db from './db';
import { removePhoto } from './photos';
import { syncReminders } from './reminders';

const MAX_BYTES = 100 * 1024 * 1024;

async function encodePhoto(uri: string): Promise<Photo> {
  if (!uri) return null;
  const file = new File(uri);
  if (!file.exists) return null;
  return { ext: file.extension || '.jpg', data: await file.base64() };
}

export async function exportBackup() {
  const [habits, entries, steps, walks, profile] = await Promise.all([
    db.loadHabits(),
    db.loadEntries(),
    db.loadSteps(),
    db.loadWalks(),
    db.loadProfile(),
  ]);

  const backup: Backup = {
    app: 'forj',
    version: 1,
    exportedAt: new Date().toISOString(),
    habits,
    entries: [],
    steps: Object.entries(steps).map(([day, value]) => ({ day, steps: value })),
    walks,
    profile: { ...profile, avatar: await encodePhoto(profile.avatar) },
  };
  for (const [habitId, days] of Object.entries(entries)) {
    for (const [day, entry] of Object.entries(days)) {
      backup.entries.push({ habitId, day, value: entry.value, note: entry.note, photo: await encodePhoto(entry.photo) });
    }
  }

  const file = new File(Paths.cache, `forj-backup-${dayKey(new Date())}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(backup));
  await shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Salvar backup do Forj' });
}

/** Abre o seletor e valida o arquivo; não altera nada. Devolve null se cancelado. */
export async function pickBackup(): Promise<Backup | null> {
  const picked = await File.pickFileAsync();
  if (picked.canceled) return null;
  if ((picked.result.size ?? 0) > MAX_BYTES) throw new Error('Arquivo grande demais.');
  return parseBackup(await picked.result.text());
}

export async function restoreBackup(backup: Backup) {
  const created: string[] = [];
  const decodePhoto = async (photo: Photo) => {
    if (!photo) return '';
    const file = new File(Paths.document, `foto-${Date.now()}-${created.length}${photo.ext}`);
    file.create();
    await file.write(photo.data, { encoding: 'base64' });
    created.push(file.uri);
    return file.uri;
  };

  const oldPhotos = Object.values(await db.loadEntries()).flatMap((days) => Object.values(days).map((e) => e.photo));
  oldPhotos.push((await db.loadProfile()).avatar);

  try {
    const entries = [];
    for (const entry of backup.entries) entries.push({ ...entry, photo: await decodePhoto(entry.photo) });
    await db.replaceAll({
      habits: backup.habits,
      entries,
      steps: backup.steps,
      walks: backup.walks,
      profile: { ...backup.profile, avatar: await decodePhoto(backup.profile.avatar) },
    });
  } catch (cause) {
    created.forEach(removePhoto);
    throw cause;
  }

  oldPhotos.forEach(removePhoto);
  await syncReminders(await db.loadHabits());
}
