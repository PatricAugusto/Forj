/** Gera os SVGs da marca e os PNGs que o Android exige. Rode com `npm run icons`. */
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, writeFileSync } from 'node:fs';

import { LOGO_CELLS, LOGO_COLORS, LOGO_RADIUS, LOGO_SIZE } from '../src/lib/logo';

type Options = { background?: boolean; scale?: number; mono?: boolean };

function svg({ background = false, scale = 1, mono = false }: Options) {
  const cells = LOGO_CELLS.filter((c) => !mono || c.state !== 'off')
    .map((c) => {
      const fill = mono ? '#FFFFFF' : c.state === 'today' ? LOGO_COLORS.today : LOGO_COLORS.lit;
      const opacity = c.state === 'off' ? ' fill-opacity="0.14"' : '';
      return `<rect x="${c.x}" y="${c.y}" width="${LOGO_SIZE}" height="${LOGO_SIZE}" rx="${LOGO_RADIUS}" fill="${fill}"${opacity}/>`;
    })
    .join('\n    ');
  const back = background ? `<rect width="100" height="100" fill="${LOGO_COLORS.background}"/>\n  ` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  ${back}<g transform="translate(50 50) scale(${scale}) translate(-50 -50)">
    ${cells}
  </g>
</svg>
`;
}

function png(file: string, width: number, options: Options) {
  writeFileSync(file, new Resvg(svg(options), { fitTo: { mode: 'width', value: width } }).render().asPng());
}

mkdirSync('assets/logo', { recursive: true });
writeFileSync('assets/logo/icon.svg', svg({ background: true, scale: 1.1 }));
writeFileSync('assets/logo/mark.svg', svg({}));

png('assets/icon.png', 1024, { background: true, scale: 1.1 });
// O Android recorta o ícone adaptativo: o desenho fica dentro do círculo central seguro.
png('assets/android-icon-foreground.png', 1024, { scale: 0.76 });
png('assets/android-icon-monochrome.png', 1024, { scale: 0.76, mono: true });
png('assets/splash-icon.png', 1024, {});
png('assets/notification-icon.png', 96, { scale: 1.45, mono: true });
