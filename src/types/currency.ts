/**
 * Monedas soportadas para los retos y para el conversor.
 *
 * Mantenemos un set chico para no abrir la caja de Pandora del UI multi-locale.
 * Las tasas de cambio se calculan contra USD como base (ver services/exchangeRates).
 */

export const CURRENCIES = ['ARS', 'USD', 'EUR'] as const;

export type Currency = (typeof CURRENCIES)[number];

export type CurrencyMeta = {
  code: Currency;
  symbol: string;
  /** locale BCP-47 que usamos para Intl.NumberFormat. */
  locale: string;
  label: string;
  flag: string;
};

export const CURRENCY_META: Record<Currency, CurrencyMeta> = {
  ARS: { code: 'ARS', symbol: '$', locale: 'es-AR', label: 'Peso argentino', flag: '🇦🇷' },
  USD: { code: 'USD', symbol: 'US$', locale: 'en-US', label: 'Dólar', flag: '🇺🇸' },
  EUR: { code: 'EUR', symbol: '€', locale: 'es-ES', label: 'Euro', flag: '🇪🇺' },
};

export const DEFAULT_CURRENCY: Currency = 'ARS';

export function isCurrency(value: unknown): value is Currency {
  return typeof value === 'string' && (CURRENCIES as readonly string[]).includes(value);
}
