import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useData } from '@/data/DataProvider';
import { pickPhoto } from '@/data/photos';
import { dayKey } from '@/lib/dates';
import { number } from '@/lib/format';
import { heatmap, isDone, stepSize, weekProgress, type Habit } from '@/lib/habits';
import { colors } from '@/lib/theme';

import { GlassCard } from './GlassCard';
import { Heatmap } from './Heatmap';
import { Button, IconButton, Stat, type IconName } from './ui';

const WEEKS = 14;

export function HabitCard({ habit }: { habit: Habit }) {
  const { entries, valuesOf, saveEntry } = useData();
  const today = dayKey(new Date());
  const values = valuesOf(habit);
  const value = values[today] ?? 0;
  const entry = entries[habit.id]?.[today];
  const done = isDone(habit, value);
  const week = weekProgress(habit, values);

  const openNote = () => router.push({ pathname: '/note', params: { habit: habit.id, day: today } });

  const addPhoto = async () => {
    if (entry?.photo) return openNote();
    const photo = await pickPhoto().catch(() => null);
    if (photo) await saveEntry(habit.id, today, { photo });
  };

  return (
    <GlassCard style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Editar ${habit.name}`}
        onPress={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
        style={styles.header}>
        <View style={styles.badge}>
          <Ionicons name={habit.icon as IconName} size={20} color={colors.accent} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>
            {habit.name}
          </Text>
          <Text style={styles.muted}>
            Meta: {number(habit.target)} {habit.unit} · {habit.daysPerWeek}x por semana
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>

      <View style={styles.stats}>
        <Stat value={`${week.done} ${week.done === 1 ? 'dia' : 'dias'}`} label="na semana" />
        <Stat value={`${week.percent}%`} label="concluído" />
        <Stat value={number(value)} label={`${habit.unit} hoje`} />
      </View>

      <Heatmap weeks={heatmap(habit, values, WEEKS)} label={`Constância de ${habit.name} nas últimas ${WEEKS} semanas`} />

      {(entry?.note || entry?.photo) && (
        <Pressable accessibilityRole="button" accessibilityLabel="Ver nota de hoje" onPress={openNote} style={styles.note}>
          {entry.photo ? <Image source={{ uri: entry.photo }} style={styles.thumb} /> : null}
          <Text style={[styles.muted, styles.flex]} numberOfLines={2}>
            {entry.note || 'Foto de hoje'}
          </Text>
        </Pressable>
      )}

      {habit.kind === 'steps' && (
        <Button variant="soft" icon="stopwatch-outline" label="Caminhada cronometrada" onPress={() => router.push('/walk')} />
      )}

      <View style={styles.actions}>
        <View style={styles.flex}>
          {habit.kind === 'steps' ? (
            <Button
              variant={done ? 'primary' : 'soft'}
              icon={done ? 'checkmark-circle' : 'footsteps'}
              label={done ? 'Meta batida' : `Faltam ${number(habit.target - value)}`}
              disabled
              onPress={() => {}}
            />
          ) : (
            <Button
              variant={done ? 'primary' : 'soft'}
              icon={done ? 'checkmark-circle' : 'ellipse-outline'}
              label={done ? 'Feito' : 'Concluir'}
              onPress={() => saveEntry(habit.id, today, { value: done ? 0 : habit.target })}
            />
          )}
        </View>
        {habit.kind === 'manual' && habit.target > 1 && !done && (
          <Button
            variant="plain"
            label={`+${stepSize(habit.target)}`}
            onPress={() => saveEntry(habit.id, today, { value: value + stepSize(habit.target) })}
          />
        )}
        <IconButton icon="document-text-outline" label="Adicionar nota" onPress={openNote} />
        <IconButton icon="image-outline" label="Adicionar foto" onPress={addPhoto} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.faint,
  },
  flex: { flex: 1 },
  name: { color: colors.text, fontSize: 17, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 13 },
  stats: { flexDirection: 'row', gap: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 44, height: 44, borderRadius: 10 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
