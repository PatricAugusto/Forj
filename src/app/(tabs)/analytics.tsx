import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { StepRing } from '@/components/StepRing';
import { Button, Stat } from '@/components/ui';
import { WeekChart } from '@/components/WeekChart';
import { useData } from '@/data/DataProvider';
import { WALK_ID } from '@/data/db';
import { dayKey, lastDays, startOfDay } from '@/lib/dates';
import { number } from '@/lib/format';
import { bestStreak, estimate, isDone, streak } from '@/lib/habits';
import { colors } from '@/lib/theme';

const PERIOD = 30;

export default function Analytics() {
  const { habits, steps, profile, valuesOf } = useData();
  const [selected, setSelected] = useState<string | null>(null);

  const week = lastDays(7).map((d) => ({ ...d, steps: steps[d.key] ?? 0 }));
  const day = week.find((d) => d.key === selected) ?? week[week.length - 1];
  const goal = habits.find((h) => h.id === WALK_ID)?.target ?? 8000;
  const { km, kcal } = estimate(day.steps, profile.heightCm, profile.weightKg);
  const since = dayKey(startOfDay(PERIOD - 1));

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Análise</Text>
        <Button variant="soft" icon="trophy-outline" label="Ver conquistas" onPress={() => router.push('/achievements')} />

        <GlassCard style={[styles.card, styles.center]}>
          <Text style={styles.muted}>{day.key === dayKey(new Date()) ? 'Hoje' : day.key.split('-').reverse().join('/')}</Text>
          <StepRing steps={day.steps} goal={goal} />
          <Text style={styles.muted}>
            ≈ {number(km, 1)} km · ≈ {number(kcal)} kcal
          </Text>
          <View style={styles.stretch}>
            <WeekChart days={week} goal={goal} selected={day.key} onSelect={setSelected} />
          </View>
        </GlassCard>

        {habits.map((habit) => {
          const values = valuesOf(habit);
          const done = Object.entries(values).filter(([key, value]) => key >= since && isDone(habit, value)).length;
          return (
            <GlassCard key={habit.id} style={styles.card}>
              <Text style={styles.name}>{habit.name}</Text>
              <View style={styles.stats}>
                <Stat value={number(streak(habit, values))} label="sequência" />
                <Stat value={number(bestStreak(habit, values))} label="recorde" />
                <Stat value={`${done}/${PERIOD}`} label="dias feitos" />
              </View>
            </GlassCard>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14 },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
  card: { padding: 18, gap: 14 },
  center: { alignItems: 'center' },
  stretch: { alignSelf: 'stretch' },
  muted: { color: colors.muted, fontSize: 14 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  stats: { flexDirection: 'row', gap: 8 },
});
