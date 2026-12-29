import { StyleSheet, Text, View } from 'react-native';

import type { Cell } from '@/lib/habits';
import { colors } from '@/lib/theme';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function Heatmap({ weeks, label }: { weeks: Cell[][]; label: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      <View style={styles.column}>
        {WEEKDAYS.map((day, index) => (
          <View key={index} style={styles.weekday}>
            <Text style={styles.text} allowFontScaling={false}>
              {day}
            </Text>
          </View>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0].key} style={[styles.column, styles.week]}>
          {week.map((cell) => (
            <View key={cell.key} style={[styles.cell, styles[cell.level]]} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  column: { gap: 4 },
  week: { flex: 1 },
  weekday: { flex: 1, width: 12, justifyContent: 'center' },
  text: { color: colors.muted, fontSize: 9 },
  cell: { aspectRatio: 1, borderRadius: 4 },
  empty: { backgroundColor: 'rgba(245, 211, 39, 0.10)' },
  partial: { backgroundColor: colors.accentMid },
  done: { backgroundColor: colors.accent },
  future: { backgroundColor: 'rgba(245, 211, 39, 0.04)' },
});
