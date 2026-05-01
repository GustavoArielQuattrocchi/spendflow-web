/**
 * Formateadores de moneda y fecha para SpendFlow.
 *
 * Para evitar instanciar formatters una y otra vez, los memoizamos por moneda.
 * El default sigue siendo ARS para no romper código existente.
 */

import { CURRENCY_META, DEFAULT_CURRENCY, type Currency } from '@/types/currency';

const currencyFormatters = new Map<Currency, Intl.NumberFormat>();
const compactFormatters = new Map<Currency, Intl.NumberFormat>();

function getCurrencyFormatter(currency: Currency): Intl.NumberFormat {
  let formatter = currencyFormatters.get(currency);
  if (!formatter) {
    const { locale } = CURRENCY_META[currency];
    // Para ARS no mostramos decimales (es ruido visual y la app no maneja centavos).
    // Para USD/EUR sí mostramos hasta 2 decimales si los hay.
    const fractionDigits = currency === 'ARS' ? 0 : 2;
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: fractionDigits,
      minimumFractionDigits: 0,
    });
    currencyFormatters.set(currency, formatter);
  }
  return formatter;
}

function getCompactFormatter(currency: Currency): Intl.NumberFormat {
  let formatter = compactFormatters.get(currency);
  if (!formatter) {
    const { locale } = CURRENCY_META[currency];
    formatter = new Intl.NumberFormat(locale, {
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    compactFormatters.set(currency, formatter);
  }
  return formatter;
}

export function formatCurrency(value: number, currency: Currency = DEFAULT_CURRENCY): string {
  if (!Number.isFinite(value)) return formatZero(currency);
  return getCurrencyFormatter(currency).format(value);
}

export function formatCompactCurrency(
  value: number,
  currency: Currency = DEFAULT_CURRENCY,
): string {
  if (!Number.isFinite(value)) return `${CURRENCY_META[currency].symbol}0`;
  return `${CURRENCY_META[currency].symbol}${getCompactFormatter(currency).format(value)}`;
}

function formatZero(currency: Currency): string {
  return getCurrencyFormatter(currency).format(0);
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
  // Aceptamos tanto formato es-AR (1.234,56) como en-US (1,234.56).
  // Estrategia: si hay coma y punto, asumimos que el último separador es el decimal.
  // Si solo hay coma, la tratamos como decimal. Si solo hay punto, ídem.
  const trimmed = input.trim();
  if (!trimmed) return null;

  let cleaned: string;
  const hasComma = trimmed.includes(',');
  const hasDot = trimmed.includes('.');

  if (hasComma && hasDot) {
    const lastComma = trimmed.lastIndexOf(',');
    const lastDot = trimmed.lastIndexOf('.');
    if (lastComma > lastDot) {
      cleaned = trimmed.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = trimmed.replace(/,/g, '');
    }
  } else if (hasComma) {
    cleaned = trimmed.replace(',', '.');
  } else {
    cleaned = trimmed;
  }

  const n = Number(cleaned);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}
