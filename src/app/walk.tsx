import { Pedometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { Button, Header, IconButton, Stat } from '@/components/ui';
import { useData } from '@/data/DataProvider';
import { readStepsBetween } from '@/data/health';
import type { Walk } from '@/lib/backup';
import { number } from '@/lib/format';
import { estimate } from '@/lib/habits';
import { colors } from '@/lib/theme';
import { formatDuration } from '@/lib/time';

/** O Health Connect pode demorar a receber os passos; por isso as sessões recentes são relidas. */
const LATE_STEPS_MS = 24 * 60 * 60 * 1000;

export default function WalkScreen() {
  const { walkStart, walks, profile, startWalk, finishWalk, updateWalk, deleteWalk } = useData();
  const [now, setNow] = useState(() => Date.now());
  const [live, setLive] = useState(0);
  const [recorded, setRecorded] = useState(0);
  const [saving, setSaving] = useState(false);
  const rechecked = useRef(false);

  useEffect(() => {
    if (!walkStart) return;
    let cancelled = false;
    let subscription: { remove: () => void } | undefined;

    // O sensor responde na hora, mas só enquanto esta tela existe.
    Pedometer.getPermissionsAsync()
      .then(({ granted }) => {
        if (granted && !cancelled) subscription = Pedometer.watchStepCount(({ steps }) => setLive(steps));
      })
      .catch(console.warn);

    // O Health Connect cobre o tempo com o app fechado.
    const read = () =>
      readStepsBetween(walkStart, new Date().toISOString()).then((steps) => {
        if (!cancelled) setRecorded(steps);
      });
    const first = setTimeout(read, 0);
    const poll = setInterval(read, 5000);
    const clock = setInterval(() => setNow(Date.now()), 1000);

    return () => {
      cancelled = true;
      subscription?.remove();
      clearTimeout(first);
      clearInterval(poll);
      clearInterval(clock);
    };
  }, [walkStart]);

  useEffect(() => {
    if (rechecked.current || walks.length === 0) return;
    rechecked.current = true;
    for (const walk of walks) {
      if (Date.now() - Date.parse(walk.end) > LATE_STEPS_MS) continue;
      readStepsBetween(walk.start, walk.end).then((steps) => {
        if (steps > walk.steps) updateWalk({ ...walk, steps });
      });
    }
  }, [walks, updateWalk]);

  const steps = Math.max(live, recorded);
  const seconds = walkStart ? Math.max(0, (now - Date.parse(walkStart)) / 1000) : 0;

  const start = async () => {
    await Pedometer.requestPermissionsAsync().catch(console.warn);
    setLive(0);
    setRecorded(0);
    setNow(Date.now());
    await startWalk();
  };

  const finish = async () => {
    if (!walkStart) return;
    setSaving(true);
    const end = new Date().toISOString();
    const counted = Math.max(steps, await readStepsBetween(walkStart, end));
    await finishWalk({ start: walkStart, end, steps: counted });
    setSaving(false);
  };

  const confirmDelete = (walk: Walk) =>
    Alert.alert('Excluir caminhada?', 'Os passos do dia não mudam, só esta sessão é apagada.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => deleteWalk(walk.start) },
    ]);

  const distance = (count: number) => `${number(estimate(count, profile.heightCm, profile.weightKg).km, 2)} km`;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Caminhada" />

        <GlassCard style={styles.card}>
          <Text style={styles.time}>{formatDuration(seconds)}</Text>
          <View style={styles.stats}>
            <Stat value={number(walkStart ? steps : 0)} label="passos" />
            <Stat value={distance(walkStart ? steps : 0)} label="distância ≈" />
          </View>
          {walkStart ? (
            <Button icon="stop" label="Encerrar" onPress={finish} disabled={saving} />
          ) : (
            <Button icon="play" label="Iniciar caminhada" onPress={start} />
          )}
          {walkStart && <Text style={styles.muted}>Pode fechar o app: o tempo continua contando.</Text>}
        </GlassCard>

        {walks.slice(0, 20).map((walk) => (
          <GlassCard key={walk.start} style={styles.item}>
            <View style={styles.flex}>
              <Text style={styles.name}>
                {new Date(walk.start).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}
              </Text>
              <Text style={styles.muted}>
                {formatDuration((Date.parse(walk.end) - Date.parse(walk.start)) / 1000)} · {number(walk.steps)} passos ·{' '}
                {distance(walk.steps)}
              </Text>
            </View>
            <IconButton icon="trash-outline" label="Excluir caminhada" onPress={() => confirmDelete(walk)} />
          </GlassCard>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14 },
  card: { padding: 20, gap: 16 },
  time: { color: colors.text, fontSize: 64, fontWeight: '200', textAlign: 'center', fontVariant: ['tabular-nums'] },
  stats: { flexDirection: 'row', gap: 8 },
  muted: { color: colors.muted, fontSize: 13 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  flex: { flex: 1 },
  name: { color: colors.text, fontSize: 15, fontWeight: '600' },
});
