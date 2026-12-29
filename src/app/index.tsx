import { Redirect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { GoalSheet } from '@/components/GoalSheet';
import { Screen } from '@/components/Screen';
import { StepRing } from '@/components/StepRing';
import { WeekChart } from '@/components/WeekChart';
import { useSteps } from '@/data/useSteps';
import { dateFromKey } from '@/lib/dates';
import { colors } from '@/lib/theme';

// Estimativas médias; variam com altura, peso e ritmo.
const METERS_PER_STEP = 0.75;
const KCAL_PER_STEP = 0.04;

const NOTICES = {
  'needs-permission': 'Conectar passos',
  'needs-update': 'Atualizar o Health Connect',
  unavailable: null,
};

export default function Home() {
  const { status, error, onboarded, goal, week, connect, changeGoal } = useSteps();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const closeGoal = useCallback(() => setEditingGoal(false), []);

  // Espera saber se é o primeiro acesso, para a tela não piscar antes das boas-vindas.
  if (!error && (onboarded === null || (!onboarded && status === 'loading'))) return <Screen>{null}</Screen>;
  if (onboarded === false && status !== 'ready' && status !== 'loading') return <Redirect href="/welcome" />;

  const today = week[week.length - 1];
  const day = week.find((d) => d.key === selectedKey) ?? today;
  const date = dateFromKey(day.key).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const km = ((day.steps * METERS_PER_STEP) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const notice = status === 'needs-permission' || status === 'needs-update' ? NOTICES[status] : null;

  return (
    <Screen overlay={editingGoal && <GoalSheet goal={goal} onChange={changeGoal} onClose={closeGoal} />}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.date}>{date}</Text>
          {error && <Text style={styles.muted}>{error}</Text>}
          {status === 'unavailable' && <Text style={styles.muted}>Health Connect indisponível neste aparelho.</Text>}
          {notice && (
            <Pressable accessibilityRole="button" onPress={connect} style={styles.notice}>
              <Text style={styles.noticeText}>{notice}</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.hero}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${day.steps} passos de uma meta de ${goal}. Toque para ajustar a meta.`}
            onPress={() => setEditingGoal(true)}>
            <StepRing steps={day.steps} goal={goal} />
          </Pressable>
          <Text style={styles.muted}>
            ≈ {km} km{'   ·   '}≈ {Math.round(day.steps * KCAL_PER_STEP)} kcal
          </Text>
        </View>

        <GlassCard style={styles.week}>
          <WeekChart
            days={week}
            goal={goal}
            selected={day.key}
            onSelect={(key) => setSelectedKey(key === today.key ? null : key)}
          />
        </GlassCard>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'space-between', padding: 20, gap: 24 },
  header: { alignItems: 'center', gap: 12, paddingTop: 12 },
  date: { color: colors.text, fontSize: 17, fontWeight: '300' },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  notice: { borderRadius: 24, paddingHorizontal: 20, paddingVertical: 14, backgroundColor: colors.faint },
  noticeText: { color: colors.accentStart, fontSize: 14, fontWeight: '600' },
  hero: { alignItems: 'center', gap: 28 },
  week: { paddingVertical: 20, paddingHorizontal: 12 },
});
