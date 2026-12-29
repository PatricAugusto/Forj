export const number = (value: number, digits = 0) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: digits });
