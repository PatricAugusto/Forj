import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors } from '@/lib/theme';

/** Manchas de luz ao fundo: sem elas o vidro não tem o que desfocar. */
export function Aurora() {
  const { width, height } = useWindowDimensions();
  const blobs = [
    { id: 'amber', color: '#F5B427', cx: width * 1.0, cy: height * 0.08, r: width * 0.75, opacity: 0.26 },
    { id: 'olive', color: '#8A8F2A', cx: 0, cy: height * 0.52, r: width * 0.8, opacity: 0.22 },
    { id: 'ember', color: '#C2641B', cx: width * 0.8, cy: height * 0.95, r: width * 0.8, opacity: 0.18 },
  ];

  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        {blobs.map((b) => (
          <RadialGradient key={b.id} id={b.id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={b.color} stopOpacity={b.opacity} />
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
