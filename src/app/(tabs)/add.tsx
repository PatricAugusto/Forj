import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { HabitForm } from '@/components/HabitForm';
import { Screen } from '@/components/Screen';
import { useData } from '@/data/DataProvider';
import { colors } from '@/lib/theme';

export default function Add() {
  const { saveHabit } = useData();
  // Trocar a chave recria o formulário vazio depois de salvar.
  const [form, setForm] = useState(0);

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Novo hábito</Text>
        <GlassCard style={styles.card}>
          <HabitForm
            key={form}
            onSave={async (habit) => {
              await saveHabit(habit);
              setForm((n) => n + 1);
              router.navigate('/');
            }}
          />
        </GlassCard>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
  card: { padding: 18 },
});
