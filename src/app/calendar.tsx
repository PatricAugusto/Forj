import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { Header, IconButton, type IconName } from '@/components/ui';
import { useData } from '@/data/DataProvider';
import { dateFromKey, dayKey } from '@/lib/dates';
import { number } from '@/lib/format';
import { isDone, monthGrid } from '@/lib/habits';
import { colors } from '@/lib/theme';

export default function Calendar() {
  const { habits, valuesOf, saveEntry } = useData();
  const today = dayKey(new Date());
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const move = (delta: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  const doneOn = (key: string) => habits.filter((h) => isDone(h, valuesOf(h)[key])).length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Calendário" />

        <GlassCard style={styles.card}>
          <View style={styles.monthRow}>
            <IconButton icon="chevron-back" label="Mês anterior" onPress={() => move(-1)} />
            <Text style={styles.month}>{month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</Text>
            <IconButton icon="chevron-forward" label="Próximo mês" onPress={() => move(1)} />
          </View>
          {monthGrid(month.getFullYear(), month.getMonth()).map((week, index) => (
            <View key={index} style={styles.week}>
              {week.map((key, weekday) => {
                if (!key) return <View key={weekday} style={styles.day} />;
                const count = doneOn(key);
                const complete = habits.length > 0 && count === habits.length;
                return (
                  <Pressable
                    key={key}
                    disabled={key > today}
                    onPress={() => setSelected(key)}
                    accessibilityRole="button"
                    accessibilityLabel={`Dia ${Number(key.slice(8))}, ${count} de ${habits.length} feitos`}
                    accessibilityState={{ selected: key === selected }}
                    style={[
                      styles.day,
                      count > 0 && styles.partial,
                      complete && styles.complete,
                      key === selected && styles.selected,
                    ]}>
                    <Text style={[styles.dayText, complete && styles.completeText, key > today && styles.future]}>
                      {Number(key.slice(8))}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </GlassCard>

        <Text style={styles.subtitle}>
          {dateFromKey(selected).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
        {habits.map((habit) => {
          const value = valuesOf(habit)[selected] ?? 0;
          const done = isDone(habit, value);
          return (
            <GlassCard key={habit.id} style={styles.item}>
              <Ionicons name={habit.icon as IconName} size={20} color={colors.accent} />
              <View style={styles.flex}>
                <Text style={styles.name}>{habit.name}</Text>
                <Text style={styles.muted}>
                  {number(value)} de {number(habit.target)} {habit.unit}
                </Text>
              </View>
              <IconButton
                icon="document-text-outline"
                label={`Nota de ${habit.name}`}
                onPress={() => router.push({ pathname: '/note', params: { habit: habit.id, day: selected } })}
              />
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={habit.name}
                accessibilityState={{ checked: done, disabled: habit.kind === 'steps' }}
                disabled={habit.kind === 'steps'}
                hitSlop={8}
                onPress={() => saveEntry(habit.id, selected, { value: done ? 0 : habit.target })}>
                <Ionicons
                  name={done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={32}
                  color={done ? colors.accent : colors.muted}
                />
              </Pressable>
            </GlassCard>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14 },
  card: { padding: 14, gap: 6 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  month: { color: colors.text, fontSize: 16, fontWeight: '600', textTransform: 'capitalize' },
  week: { flexDirection: 'row', gap: 6 },
  day: { flex: 1, aspectRatio: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  partial: { backgroundColor: colors.accentSoft },
  complete: { backgroundColor: colors.accent },
  selected: { borderWidth: 2, borderColor: colors.text },
  dayText: { color: colors.text, fontSize: 14 },
  completeText: { color: colors.onAccent, fontWeight: '700' },
  future: { color: colors.muted, opacity: 0.4 },
  subtitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  flex: { flex: 1 },
  name: { color: colors.text, fontSize: 15, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 13 },
});
