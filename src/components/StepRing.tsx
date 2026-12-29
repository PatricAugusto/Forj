import { useEffect } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colors } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const STROKE = 10;

export function StepRing({ steps, goal }: { steps: number; goal: number }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 80, 300);
  const radius = (size - STROKE) / 2;
  const length = 2 * Math.PI * radius;

  const progress = useSharedValue(0);
  const target = Math.min(steps / goal, 1);

  useEffect(() => {
    progress.set(withTiming(target, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [progress, target]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - progress.get()),
    // Sem isto a ponta arredondada vira um ponto quando não há passos.
    strokeOpacity: progress.get() > 0 ? 1 : 0,
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.ring}>
        <Defs>
          <LinearGradient id="progress" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.accentStart} />
            <Stop offset="1" stopColor={colors.accentEnd} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.faint} strokeWidth={STROKE} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#progress)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={length}
          animatedProps={animatedProps}
          fill="none"
        />
      </Svg>
      <Text style={styles.steps} maxFontSizeMultiplier={1.2}>
        {steps.toLocaleString('pt-BR')}
      </Text>
      <Text style={styles.label} maxFontSizeMultiplier={1.4}>
        de {goal.toLocaleString('pt-BR')} passos
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
  steps: { color: colors.text, fontSize: 68, fontWeight: '200', fontVariant: ['tabular-nums'] },
  label: { color: colors.muted, fontSize: 15 },
});
