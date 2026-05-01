import {
  ArrowLeftRight,
  ChevronLeft,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Snackbar, useSnackbar } from '@/components/Snackbar';
import { Palette, Radius, Spacing, gradient } from '@/constants/theme';
import {
  convertAmount,
  getRates,
  isCacheStale,
  type RatesPayload,
} from '@/services/exchangeRates';
import { CURRENCIES, CURRENCY_META, type Currency } from '@/types/currency';
import { formatRelativeTime, parseAmount } from '@/utils/format';

export function ConverterScreen() {
  const navigate = useNavigate();
  const snack = useSnackbar();

  const [from, setFrom] = useState<Currency>('USD');
  const [to, setTo] = useState<Currency>('ARS');
  const [amount, setAmount] = useState<string>('100');
  const [rates, setRates] = useState<RatesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const payload = await getRates({ force });
      setRates(payload);
    } catch (err) {
      setError((err as Error)?.message ?? 'No pudimos traer las tasas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(false);
  }, []);

  const parsed = parseAmount(amount);
  const converted = useMemo(() => {
    if (!rates || parsed === null) return null;
    return convertAmount(parsed, from, to, rates.rates);
  }, [rates, parsed, from, to]);

  const stale = rates ? isCacheStale(rates) : false;

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleRefresh = async () => {
    await load(true);
    snack.show('Tasas actualizadas');
  };

  const fromMeta = CURRENCY_META[from];
  const toMeta = CURRENCY_META[to];

  return (
    <>
      <header className="app-header">
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="app-header__title">Conversor de monedas</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={handleRefresh}
          aria-label="Actualizar tasas"
          disabled={loading}
        >
          <RefreshCw
            size={18}
            style={{
              animation: loading ? 'spin 1s linear infinite' : undefined,
            }}
          />
        </button>
      </header>

      <main className="screen">
        <section
          style={{
            background: gradient(Palette.indigo[500], Palette.indigo[700]),
            color: '#FFFFFF',
            padding: Spacing.xl,
            borderRadius: Radius.xl,
            boxShadow: '0 12px 24px -8px rgba(15, 23, 42, 0.25)',
          }}
        >
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>Estás convirtiendo</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: Spacing.sm, marginTop: 6 }}>
            <input
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              style={{
                background: 'transparent',
                color: '#FFFFFF',
                border: 'none',
                outline: 'none',
                fontSize: 36,
                fontWeight: 800,
                letterSpacing: -0.5,
                width: '100%',
                padding: 0,
              }}
            />
            <span style={{ fontSize: 22, fontWeight: 700, opacity: 0.9 }}>{from}</span>
          </div>

          <div
            style={{
              height: 1,
              background: 'rgba(255,255,255,0.25)',
              margin: `${Spacing.md}px 0`,
            }}
          />

          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>Equivale a</p>
          <p
            style={{
              fontSize: 36,
              fontWeight: 800,
              letterSpacing: -0.5,
              marginTop: 4,
              minHeight: 44,
            }}
          >
            {converted === null
              ? '—'
              : new Intl.NumberFormat(toMeta.locale, {
                  style: 'currency',
                  currency: to,
                  maximumFractionDigits: to === 'ARS' ? 0 : 2,
                }).format(converted)}
          </p>

          {rates && parsed !== null && parsed > 0 ? (
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 }}>
              1 {from} = {(rates.rates[to] / rates.rates[from]).toFixed(4)} {to}
            </p>
          ) : null}
        </section>

        <section
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: Spacing.lg,
            padding: Spacing.lg,
          }}
        >
          <CurrencyPicker
            label={`De (${fromMeta.flag})`}
            value={from}
            onChange={(c) => {
              if (c === to) setTo(from);
              setFrom(c);
            }}
          />

          <button
            type="button"
            onClick={handleSwap}
            className="btn btn--outlined"
            style={{ alignSelf: 'center', borderRadius: Radius.pill }}
            aria-label="Invertir monedas"
          >
            <ArrowLeftRight size={16} /> Invertir
          </button>

          <CurrencyPicker
            label={`A (${toMeta.flag})`}
            value={to}
            onChange={(c) => {
              if (c === from) setFrom(to);
              setTo(c);
            }}
          />
        </section>

        <FooterStatus
          rates={rates}
          loading={loading}
          error={error}
          stale={stale}
          onRetry={() => void load(true)}
        />
      </main>

      <Snackbar message={snack.message} onDismiss={snack.dismiss} />
    </>
  );
}

function CurrencyPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Currency;
  onChange: (currency: Currency) => void;
}) {
  return (
    <div className="field" style={{ margin: 0 }}>
      <span className="field__label">{label}</span>
      <div
        role="radiogroup"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: Spacing.sm,
        }}
      >
        {CURRENCIES.map((c) => {
          const meta = CURRENCY_META[c];
          const selected = c === value;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(c)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                padding: '10px 8px',
                borderRadius: Radius.lg,
                border: `1.5px solid ${
                  selected ? 'var(--color-primary)' : 'var(--color-outline-variant)'
                }`,
                background: selected
                  ? 'var(--color-primary-container)'
                  : 'var(--color-surface)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ fontSize: 22 }}>{meta.flag}</span>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 13,
                  color: selected ? 'var(--color-primary)' : 'var(--color-on-background)',
                }}
              >
                {meta.code}
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: 'var(--color-on-surface-variant)',
                  textAlign: 'center',
                  lineHeight: 1.2,
                }}
              >
                {meta.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FooterStatus({
  rates,
  loading,
  error,
  stale,
  onRetry,
}: {
  rates: RatesPayload | null;
  loading: boolean;
  error: string | null;
  stale: boolean;
  onRetry: () => void;
}) {
  if (loading && !rates) {
    return (
      <p className="muted" style={{ textAlign: 'center', fontSize: 13 }}>
        Cargando tasas…
      </p>
    );
  }

  if (error && !rates) {
    return (
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: Spacing.md,
          padding: Spacing.lg,
        }}
      >
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: Radius.md,
            background: Palette.rose[500],
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <WifiOff size={18} color="#FFFFFF" />
        </span>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: 14 }}>No pudimos traer las tasas</p>
          <p className="muted" style={{ fontSize: 12 }}>{error}</p>
        </div>
        <button type="button" className="btn btn--outlined" onClick={onRetry}>
          Reintentar
        </button>
      </div>
    );
  }

  if (!rates) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        textAlign: 'center',
      }}
    >
      <p className="muted" style={{ fontSize: 12 }}>
        Cotización del proveedor: {formatRelativeTime(rates.providerUpdatedAt)}
      </p>
      <p className="muted" style={{ fontSize: 11 }}>
        {stale
          ? 'Datos en cache. Toca el ↻ para actualizar.'
          : `En tu dispositivo: ${formatRelativeTime(rates.cachedAt)}`}
      </p>
      <p className="muted" style={{ fontSize: 11 }}>
        Fuente: open.er-api.com (gratis, sin cuenta)
      </p>
    </div>
  );
}
