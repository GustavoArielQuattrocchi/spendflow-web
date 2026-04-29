/**
 * Formateadores de moneda y fecha para SpendFlow.
 * Usamos es-AR como locale por defecto para mostrar separador de miles "."
 * y símbolo "$". Si el día de mañana queremos i18n, este es el único lugar a tocar.
 */

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat('es-AR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '$0';
  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value: number): string {
  if (!Number.isFinite(value)) return '$0';
  return `$${compactFormatter.format(value)}`;
}

export function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return 'recién';
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `hace ${days} d`;
  return new Date(timestamp).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
  });
}

/**
 * Parsea un string de input numérico tolerando coma decimal y separadores.
 * Devuelve null si no es un número válido positivo.
 */
export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/\./g, '').replace(',', '.').trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}
