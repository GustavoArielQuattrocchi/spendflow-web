import { Copy } from '@/constants/copy';
import { Radius, Spacing } from '@/constants/theme';
import { CURRENCIES, CURRENCY_META, type Currency } from '@/types/currency';

type Props = {
  value: Currency;
  onChange: (currency: Currency) => void;
  showHelper?: boolean;
};

/**
 * Selector compacto de moneda para reutilizar en setup personal y compartido.
 * Tres chips horizontales con bandera, código y label.
 */
export function CurrencyChooser({ value, onChange, showHelper = true }: Props) {
  return (
    <div className="field" style={{ margin: 0 }}>
      <label className="field__label">{Copy.currency.label}</label>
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
                padding: '10px 6px',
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
              <span style={{ fontSize: 20, lineHeight: 1 }}>{meta.flag}</span>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 12,
                  color: selected ? 'var(--color-primary)' : 'var(--color-on-background)',
                }}
              >
                {meta.code}
              </span>
            </button>
          );
        })}
      </div>
      {showHelper ? (
        <p className="muted" style={{ fontSize: 11, marginLeft: Spacing.md, marginTop: 4 }}>
          {Copy.currency.helper}
        </p>
      ) : null}
    </div>
  );
}
