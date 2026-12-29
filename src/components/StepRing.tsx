import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colors } from '@/lib/theme';

const SIZE = 250;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

export function StepRing({ steps, goal }: { steps: number; goal: number }) {
  const progress = Math.min(steps / goal, 1);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`${steps} passos de uma meta de ${goal}`}>
      <Svg width={SIZE} height={SIZE} style={styles.ring}>
        <Defs>
          <LinearGradient id="progress" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.accentStart} />
            <Stop offset="1" stopColor={colors.accentEnd} />
          </LinearGradient>
        </Defs>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={colors.faint} strokeWidth={STROKE} fill="none" />
        {progress > 0 && (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="url(#progress)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - progress)}
            fill="none"
          />
        )}
      </Svg>
      <Text style={styles.steps} maxFontSizeMultiplier={1.2}>
        {steps.toLocaleString('pt-BR')}
      </Text>
      <Text style={styles.label}>passos</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  steps: { color: colors.text, fontSize: 56, fontWeight: '200', fontVariant: ['tabular-nums'] },
  label: { color: colors.muted, fontSize: 15, letterSpacing: 2 },
});
