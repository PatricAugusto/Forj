import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/lib/theme';

const HEIGHT = 72;

type Day = { key: string; label: string; steps: number };

type Props = { days: Day[]; goal: number; selected: string; onSelect: (key: string) => void };

export function WeekChart({ days, goal, selected, onSelect }: Props) {
  const max = Math.max(goal, ...days.map((d) => d.steps));

  return (
    <View style={styles.row}>
      {days.map((day) => {
        const active = day.key === selected;
        return (
          <Pressable
            key={day.key}
            style={styles.column}
            onPress={() => onSelect(day.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Dia ${day.key.slice(8)}: ${day.steps} passos`}>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  { height: Math.max(6, (day.steps / max) * HEIGHT) },
                  day.steps >= goal && styles.reached,
                  !active && styles.inactive,
                ]}
              />
            </View>
            <Text style={[styles.label, active && styles.activeLabel]}>{day.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', gap: 10 },
  track: { height: HEIGHT, justifyContent: 'flex-end' },
  bar: { width: 8, borderRadius: 4, backgroundColor: colors.text },
  reached: { backgroundColor: colors.accentStart },
  inactive: { opacity: 0.35 },
  label: { color: colors.muted, fontSize: 12 },
  activeLabel: { color: colors.text, fontWeight: '700' },
});
