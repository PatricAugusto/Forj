import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { Header } from '@/components/ui';
import { useData } from '@/data/DataProvider';
import { achievements } from '@/lib/achievements';
import { number } from '@/lib/format';
import { colors } from '@/lib/theme';

export default function Achievements() {
  const { steps, habits, walks, valuesOf } = useData();
  const list = achievements({
    steps,
    habits: habits.map((habit) => ({ habit, values: valuesOf(habit) })),
    walks: walks.length,
  });
  const unlocked = list.filter((a) => a.value >= a.target).length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Header title="Conquistas" />
        <Text style={styles.muted}>
          {unlocked} de {list.length} desbloqueadas
        </Text>
        {list.map((item) => {
          const done = item.value >= item.target;
          return (
            <GlassCard key={item.id} style={styles.item}>
              <View style={[styles.badge, done && styles.badgeDone]}>
                <Ionicons name={item.icon} size={20} color={done ? colors.onAccent : colors.muted} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.name}>{item.title}</Text>
                <View style={styles.track}>
                  <View style={[styles.bar, { width: `${(item.value / item.target) * 100}%` }]} />
                </View>
                <Text style={styles.muted}>
                  {number(item.value)} de {number(item.target)}
                </Text>
              </View>
            </GlassCard>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.faint,
  },
  badgeDone: { backgroundColor: colors.accent },
  flex: { flex: 1, gap: 6 },
  name: { color: colors.text, fontSize: 15, fontWeight: '600' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.faint },
  bar: { height: 6, backgroundColor: colors.accent },
  muted: { color: colors.muted, fontSize: 13 },
});
