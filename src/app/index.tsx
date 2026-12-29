import { BlurTargetView } from 'expo-blur';
import { useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Aurora } from '@/components/Aurora';
import { BlurTargetContext, GlassCard } from '@/components/GlassCard';
import { StepRing } from '@/components/StepRing';
import { WeekChart } from '@/components/WeekChart';
import { useSteps } from '@/data/useSteps';
import { colors } from '@/lib/theme';

// Estimativas médias; variam com altura, peso e ritmo.
const METERS_PER_STEP = 0.75;
const KCAL_PER_STEP = 0.04;

const PROMPTS = {
  'needs-permission': {
    text: 'Permita a leitura de passos para o Forj contar o seu dia, mesmo fechado.',
    action: 'Permitir',
  },
  'needs-update': { text: 'Instale ou atualize o Health Connect para contar passos.', action: 'Atualizar' },
  unavailable: { text: 'Este aparelho não oferece o Health Connect.', action: null },
};

export default function Today() {
  const target = useRef<ComponentRef<typeof View>>(null);
  const { status, error, goal, week, today, connect, changeGoal } = useSteps();
  const prompt = status === 'loading' || status === 'ready' ? null : PROMPTS[status];
  const date = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <View style={styles.screen}>
      <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
        <Aurora />
      </BlurTargetView>

      <BlurTargetContext.Provider value={target}>
        <SafeAreaView style={styles.screen}>
          <ScrollView contentContainerStyle={styles.content}>
            <View>
              <Text style={styles.title}>Hoje</Text>
              <Text style={styles.muted}>{date}</Text>
            </View>

            {error && <Text style={styles.muted}>{error}</Text>}

            {prompt && (
              <GlassCard style={styles.card}>
                <Text style={styles.body}>{prompt.text}</Text>
                {prompt.action && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={connect}
                    style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
                    <Text style={styles.primaryText}>{prompt.action}</Text>
                  </Pressable>
                )}
              </GlassCard>
            )}

            <GlassCard style={[styles.card, styles.center]}>
              <StepRing steps={today} goal={goal} />
              <View style={styles.goalRow}>
                <GoalButton label="−" hint="Diminuir meta" onPress={() => changeGoal(-500)} />
                <Text style={styles.muted}>meta {goal.toLocaleString('pt-BR')}</Text>
                <GoalButton label="+" hint="Aumentar meta" onPress={() => changeGoal(500)} />
              </View>
            </GlassCard>

            <View style={styles.stats}>
              <Stat
                label="distância"
                value={`≈ ${((today * METERS_PER_STEP) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`}
              />
              <Stat label="energia" value={`≈ ${Math.round(today * KCAL_PER_STEP)} kcal`} />
            </View>

            <GlassCard style={styles.card}>
              <Text style={styles.muted}>Últimos 7 dias</Text>
              <WeekChart days={week} goal={goal} />
            </GlassCard>
          </ScrollView>
        </SafeAreaView>
      </BlurTargetContext.Provider>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <GlassCard style={styles.card}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.muted}>{label}</Text>
      </GlassCard>
    </View>
  );
}

function GoalButton({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
      <Text style={styles.value}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  title: { color: colors.text, fontSize: 36, fontWeight: '300' },
  muted: { color: colors.muted, fontSize: 14 },
  body: { color: colors.text, fontSize: 16, lineHeight: 23 },
  value: { color: colors.text, fontSize: 22, fontWeight: '300' },
  card: { padding: 22, gap: 16 },
  center: { alignItems: 'center' },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.faint,
  },
  stats: { flexDirection: 'row', gap: 16 },
  stat: { flex: 1 },
  primary: { borderRadius: 24, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.accentStart },
  primaryText: { color: colors.background, fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.7 },
});
