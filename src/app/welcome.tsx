import { router } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { saveOnboarded } from '@/data/db';
import { useSteps } from '@/data/useSteps';
import { colors } from '@/lib/theme';

const POINTS = [
  'Conta seus passos mesmo com o app fechado.',
  'Funciona sem internet e sem conta.',
  'Seus dados ficam no seu aparelho.',
];

export default function Welcome() {
  const { status, error, connect } = useSteps();

  const finish = useCallback(async () => {
    await saveOnboarded().catch(console.warn);
    router.replace('/');
  }, []);

  // Cobre também a volta das configurações do Health Connect.
  useEffect(() => {
    if (status === 'ready') finish();
  }, [status, finish]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <Text style={styles.brand}>Forj</Text>
          <Text style={styles.title}>Cada passo conta.</Text>
        </View>

        <GlassCard style={styles.points}>
          {POINTS.map((point) => (
            <View key={point} style={styles.point}>
              <View style={styles.dot} />
              <Text style={styles.body}>{point}</Text>
            </View>
          ))}
        </GlassCard>

        <View style={styles.actions}>
          {error && <Text style={styles.muted}>{error}</Text>}
          {status === 'unavailable' && <Text style={styles.muted}>Este aparelho não oferece o Health Connect.</Text>}
          {status === 'needs-permission' && <PrimaryButton label="Permitir leitura de passos" onPress={connect} />}
          {status === 'needs-update' && <PrimaryButton label="Atualizar o Health Connect" onPress={connect} />}
          <Pressable accessibilityRole="button" onPress={finish} style={styles.skip}>
            <Text style={styles.muted}>Agora não</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'space-between', padding: 24, gap: 24 },
  intro: { paddingTop: 48, gap: 8 },
  brand: { color: colors.accentStart, fontSize: 15, fontWeight: '600', letterSpacing: 4 },
  title: { color: colors.text, fontSize: 40, fontWeight: '200' },
  points: { padding: 24, gap: 20 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accentStart },
  body: { flex: 1, color: colors.text, fontSize: 16, lineHeight: 23 },
  actions: { gap: 8 },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  skip: { paddingVertical: 14 },
});
