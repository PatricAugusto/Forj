import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '@/lib/theme';

/** Manchas de luz ao fundo: sem elas o vidro não tem o que desfocar. */
export function Aurora() {
  const { width, height } = useWindowDimensions();
  const blobs = [
    { id: 'violet', color: '#6C4BFF', cx: width * 0.05, cy: height * 0.14, r: width * 0.8 },
    { id: 'teal', color: '#12C9A0', cx: width * 1.0, cy: height * 0.42, r: width * 0.75 },
    { id: 'blue', color: '#2C6BFF', cx: width * 0.25, cy: height * 0.86, r: width * 0.85 },
  ];

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        {blobs.map((b) => (
          <RadialGradient key={b.id} id={b.id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={b.color} stopOpacity={0.75} />
            <Stop offset="1" stopColor={b.color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <Rect width="100%" height="100%" fill={colors.background} />
      {blobs.map((b) => (
        <Circle key={b.id} cx={b.cx} cy={b.cy} r={b.r} fill={`url(#${b.id})`} />
      ))}
    </Svg>
  );
}
