/** Chave AAAA-MM-DD no fuso do aparelho (toISOString usaria UTC). */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Inverso de dayKey (new Date('AAAA-MM-DD') seria interpretado como UTC). */
export function dateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Meia-noite local de `daysAgo` dias atrás. */
export function startOfDay(daysAgo = 0): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** Os últimos `count` dias, do mais antigo até hoje. */
export function lastDays(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const date = startOfDay(count - 1 - index);
    return { key: dayKey(date), label: WEEKDAYS[date.getDay()] };
  });
}
