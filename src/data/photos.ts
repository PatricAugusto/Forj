import { File, Paths } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';

/** Copia a foto escolhida para a pasta do app, para ela não sumir se o original for apagado. */
export async function pickPhoto(): Promise<string | null> {
  const result = await launchImageLibraryAsync({ mediaTypes: 'images', quality: 0.6 });
  if (result.canceled) return null;
  const source = new File(result.assets[0].uri);
  const copy = new File(Paths.document, `foto-${Date.now()}${source.extension || '.jpg'}`);
  await source.copy(copy);
  return copy.uri;
}

export function removePhoto(uri: string) {
  if (!uri) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}
