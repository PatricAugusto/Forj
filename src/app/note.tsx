import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Field } from '@/components/ui';
import { useData } from '@/data/DataProvider';
import { pickPhoto, removePhoto } from '@/data/photos';
import { dateFromKey } from '@/lib/dates';
import { colors } from '@/lib/theme';

export default function Note() {
  const { habit, day } = useLocalSearchParams<{ habit: string; day: string }>();
  const { habits, entries, saveEntry } = useData();
  const insets = useSafeAreaInsets();
  const saved = entries[habit]?.[day];
  const [note, setNote] = useState(saved?.note ?? '');

  const date = dateFromKey(day).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

  const changePhoto = async () => {
    const photo = await pickPhoto().catch(() => null);
    if (!photo) return;
    removePhoto(saved?.photo ?? '');
    await saveEntry(habit, day, { photo });
  };

  const clearPhoto = async () => {
    removePhoto(saved?.photo ?? '');
    await saveEntry(habit, day, { photo: '' });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={() => router.back()} accessibilityLabel="Fechar" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>
            {habits.find((h) => h.id === habit)?.name} · {date}
          </Text>
          <Field label="Nota" value={note} onChangeText={setNote} multiline maxLength={500} placeholder="Como foi?" />
          {saved?.photo ? <Image source={{ uri: saved.photo }} style={styles.photo} /> : null}
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button variant="soft" icon="image-outline" label={saved?.photo ? 'Trocar foto' : 'Adicionar foto'} onPress={changePhoto} />
            </View>
            {saved?.photo ? <Button variant="plain" icon="trash-outline" label="Remover" onPress={clearPhoto} /> : null}
          </View>
          <Button
            label="Salvar"
            onPress={async () => {
              await saveEntry(habit, day, { note: note.trim() });
              router.back();
            }}
          />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.7)' },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.surface,
  },
  content: { padding: 20, gap: 14 },
  title: { color: colors.text, fontSize: 17, fontWeight: '600' },
  photo: { width: '100%', height: 200, borderRadius: 16 },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
