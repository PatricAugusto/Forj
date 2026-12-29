import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/lib/theme';

const HEIGHT = 80;

type Day = { key: string; label: string; steps: number };

export function WeekChart({ days, goal }: { days: Day[]; goal: number }) {
  const max = Math.max(goal, ...days.map((d) => d.steps));

  return (
    <View style={styles.row}>
      {days.map((day) => (
        <View
          key={day.key}
          style={styles.column}
          accessible
          accessibilityLabel={`${day.key.slice(8)}: ${day.steps} passos`}>
          <View style={styles.track}>
            <View
              style={[
                styles.bar,
                { height: Math.max(4, (day.steps / max) * HEIGHT) },
                day.steps >= goal && styles.reached,
              ]}
            />
          </View>
          <Text style={styles.label}>{day.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { alignItems: 'center', gap: 8 },
  track: { height: HEIGHT, justifyContent: 'flex-end' },
  bar: { width: 10, borderRadius: 5, backgroundColor: 'rgba(255, 255, 255, 0.34)' },
  reached: { backgroundColor: colors.accentStart },
  label: { color: colors.muted, fontSize: 12 },
});
