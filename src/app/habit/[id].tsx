import { router, useLocalSearchParams } from 'expo-router';
import { Alert, ScrollView, StyleSheet } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { HabitForm } from '@/components/HabitForm';
import { Screen } from '@/components/Screen';
import { Button, Header } from '@/components/ui';
import { useData } from '@/data/DataProvider';

export default function EditHabit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, saveHabit, deleteHabit } = useData();
  const habit = habits.find((h) => h.id === id);

  const confirmDelete = () =>
    Alert.alert('Excluir hábito?', 'O histórico, as notas e as fotos dele serão apagados.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          router.back();
          await deleteHabit(id);
        },
      },
    ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Header title={habit?.name ?? 'Hábito'} />
        {habit && (
          <>
            <GlassCard style={styles.card}>
              <HabitForm
                habit={habit}
                onSave={async (next) => {
                  await saveHabit(next);
                  router.back();
                }}
              />
            </GlassCard>
            {habit.kind === 'manual' && <Button variant="plain" icon="trash-outline" label="Excluir hábito" onPress={confirmDelete} />}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ content: { padding: 16, gap: 16 }, card: { padding: 18 } });
