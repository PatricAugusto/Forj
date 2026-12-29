import Svg, { Rect } from 'react-native-svg';

import { LOGO_CELLS, LOGO_COLORS, LOGO_RADIUS, LOGO_SIZE } from '@/lib/logo';

/** A marca sem fundo; `size` é a altura do quadro, com uma pequena margem. */
export function Logo({ size = 48 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="18 18 64 64" accessibilityLabel="Forj">
      {LOGO_CELLS.map((cell) => (
        <Rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={LOGO_SIZE}
          height={LOGO_SIZE}
          rx={LOGO_RADIUS}
          fill={cell.state === 'today' ? LOGO_COLORS.today : LOGO_COLORS.lit}
          fillOpacity={cell.state === 'off' ? 0.14 : 1}
        />
      ))}
    </Svg>
  );
}
