/**
 * Servicio de tipos de cambio.
 *
 * - Fuente: https://open.er-api.com/v6/latest/USD (gratis, sin auth, base USD).
 * - Cache: localStorage. TTL razonable de 6 horas (las tasas cambian a lo largo del día
 *   pero un poco de stale es aceptable y nos ahorra requests + permite uso offline).
 * - Conversión interna: las tasas tienen base USD, así que para convertir entre dos
 *   monedas cualesquiera (X → Y) hacemos: amount * (rates[Y] / rates[X]).
 */

import type { Currency } from '@/types/currency';

const ENDPOINT = 'https://open.er-api.com/v6/latest/USD';
const STORAGE_KEY = '@spendflow:exchange-rates:v1';
const STALE_AFTER_MS = 6 * 60 * 60 * 1000; // 6 horas

export type RatesPayload = {
  /** mapa de moneda → tasa relativa a USD. Por convención rates['USD'] === 1. */
  rates: Record<string, number>;
  /** timestamp en ms de cuando el proveedor publicó las tasas. */
  providerUpdatedAt: number;
  /** timestamp en ms de cuando lo guardamos en cache local. */
  cachedAt: number;
};

type ApiResponse = {
  result: 'success' | 'error';
  base_code: string;
  time_last_update_unix: number;
  rates: Record<string, number>;
};

function readCache(): RatesPayload | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RatesPayload;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.rates ||
      typeof parsed.rates.USD !== 'number'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload: RatesPayload): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage lleno o deshabilitado; no es bloqueante.
  }
}

async function fetchFromNetwork(): Promise<RatesPayload> {
  const res = await fetch(ENDPOINT, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`No pudimos consultar las tasas (HTTP ${res.status})`);
  }
  const json = (await res.json()) as ApiResponse;
  if (json.result !== 'success' || !json.rates) {
    throw new Error('La API devolvió una respuesta inesperada');
  }
  const payload: RatesPayload = {
    rates: json.rates,
    providerUpdatedAt: json.time_last_update_unix * 1000,
    cachedAt: Date.now(),
  };
  writeCache(payload);
  return payload;
}

export type GetRatesOptions = {
  /** Si true, ignora la cache y trae datos frescos (igualmente persiste). */
  force?: boolean;
};

/**
 * Devuelve las tasas. Estrategia stale-while-revalidate:
 * - Si hay cache y no está vencida, la devuelve de inmediato.
 * - Si está vencida o no hay cache, intenta fetch.
 * - Si el fetch falla pero hay cache (aunque vencida), la devolvemos para que la app
 *   funcione offline. El consumidor decide si avisa "datos viejos".
 */
export async function getRates({ force = false }: GetRatesOptions = {}): Promise<RatesPayload> {
  const cached = readCache();
  const isFresh =
    cached !== null && Date.now() - cached.cachedAt < STALE_AFTER_MS;

  if (cached && isFresh && !force) {
    return cached;
  }

  try {
    return await fetchFromNetwork();
  } catch (err) {
    if (cached) return cached;
    throw err;
  }
}

/**
 * Convierte un monto entre dos monedas usando un payload de tasas.
 * Las tasas están en base USD: rates[X] = cuántas unidades de X por 1 USD.
 *
 * Para ir de X → Y:  monto_USD = monto_X / rates[X];  monto_Y = monto_USD * rates[Y]
 * Equivalente compacto: monto * (rates[Y] / rates[X])
 */
export function convertAmount(
  amount: number,
  from: Currency,
  to: Currency,
  rates: Record<string, number>,
): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return 0;
  return amount * (toRate / fromRate);
}

export function isCacheStale(payload: RatesPayload): boolean {
  return Date.now() - payload.cachedAt >= STALE_AFTER_MS;
}
