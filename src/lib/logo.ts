/**
 * Marca do Forj: um "F" feito dos quadrados do mapa de constância.
 * Usado no app (Logo.tsx) e para gerar os ícones (scripts/generate-icons.ts).
 */
export const LOGO_COLORS = { background: '#0B0B0C', lit: '#F5D327', today: '#FFF3B0' };

const CELL = 10;
const GAP = 2.5;
// '#' aceso, '*' hoje, '.' apagado
const ROWS = ['###*', '#...', '###.', '#...', '#...'];

export const LOGO_RADIUS = 2.6;
export const LOGO_SIZE = CELL;
/** Deslocamento que centraliza a grade num quadro de 100 × 100. */
const LEFT = (100 - (ROWS[0].length * (CELL + GAP) - GAP)) / 2;
const TOP = (100 - (ROWS.length * (CELL + GAP) - GAP)) / 2;

export const LOGO_CELLS = ROWS.flatMap((row, y) =>
  [...row].map((mark, x) => ({
    x: LEFT + x * (CELL + GAP),
    y: TOP + y * (CELL + GAP),
    state: mark === '#' ? ('lit' as const) : mark === '*' ? ('today' as const) : ('off' as const),
  })),
);
