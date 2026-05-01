import { CalendarDays, Check, Rocket, Target } from 'lucide-react';
import { useState } from 'react';

import { CurrencyChooser } from '@/components/CurrencyChooser';
import { Copy } from '@/constants/copy';
import { Radius, Spacing } from '@/constants/theme';
import { CURRENCY_META, DEFAULT_CURRENCY, type Currency } from '@/types/currency';
import { parseAmount } from '@/utils/format';

type Variant = 'onboarding' | 'edit';

type Props = {
  variant?: Variant;
  initialBudget?: number | null;
  initialDurationDays?: number | null;
  initialCurrency?: Currency;
  /** Solo en onboarding mostramos el campo de nombre. */
  showNameField?: boolean;
  initialName?: string;
  onSubmit: (input: {
    amount: number;
    durationDays: number | null;
    name: string;
    currency: Currency;
  }) => void | Promise<void>;
  onCancel?: () => void;
};

const QUICK_AMOUNTS_BY_CURRENCY: Record<Currency, number[]> = {
  ARS: [50_000, 100_000, 200_000, 500_000],
  USD: [100, 300, 500, 1000],
  EUR: [100, 300, 500, 1000],
};

const QUICK_DAYS = [7, 15, 30, 60];

export function BudgetSetup({
  variant = 'onboarding',
  initialBudget,
  initialDurationDays,
  initialCurrency,
  showNameField = false,
  initialName = '',
  onSubmit,
  onCancel,
}: Props) {
  const [amount, setAmount] = useState<string>(initialBudget ? String(initialBudget) : '');
  const [days, setDays] = useState<string>(
    initialDurationDays ? String(initialDurationDays) : '',
  );
  const [name, setName] = useState<string>(initialName);
  const [currency, setCurrency] = useState<Currency>(initialCurrency ?? DEFAULT_CURRENCY);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const parsedAmount = parseAmount(amount);
  const parsedDays = days.trim() ? parseInt(days, 10) : null;
  const daysValid = parsedDays === null || (Number.isFinite(parsedDays) && parsedDays > 0);
  const nameValid = !showNameField || name.trim().length > 0;

  const amountError = touched && parsedAmount === null;
  const daysError = touched && days.trim() !== '' && !daysValid;
  const nameError = touched && !nameValid;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    if (parsedAmount === null || !daysValid || !nameValid) return;
    setSubmitting(true);
    try {
      await onSubmit({
        amount: parsedAmount,
        durationDays: parsedDays && parsedDays > 0 ? parsedDays : null,
        name: name.trim(),
        currency,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isOnboarding = variant === 'onboarding';
  const currencySymbol = CURRENCY_META[currency].symbol;
  const quickAmounts = QUICK_AMOUNTS_BY_CURRENCY[currency];

  return (
    <form className="card" onSubmit={handleSubmit}>
      {isOnboarding ? (
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: Radius.lg,
            background: 'var(--color-primary-container)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: Spacing.sm,
          }}
        >
          <Target size={28} color="var(--color-primary)" />
        </div>
      ) : null}

      <h2 className="card__title">
        {isOnboarding ? Copy.personal.setupTitle : 'Editar la meta'}
      </h2>
      <p className="card__subtitle">{Copy.personal.setupSubtitle}</p>

      <div style={{ marginTop: Spacing.sm }}>
        <CurrencyChooser value={currency} onChange={setCurrency} />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="budget-amount">
          Monto objetivo
        </label>
        <div className={`field__input-wrap${amountError ? ' field__input-wrap--error' : ''}`}>
          <span className="field__affix">{currencySymbol}</span>
          <input
            id="budget-amount"
            className="field__input"
            type="text"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        {amountError ? <p className="field__error">{Copy.errors.invalidAmount}</p> : null}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: Spacing.sm,
          marginTop: Spacing.sm,
        }}
      >
        {quickAmounts.map((a) => (
          <button
            key={a}
            type="button"
            className="chip"
            onClick={() => setAmount(String(a))}
          >
            {`${currencySymbol}${a.toLocaleString(CURRENCY_META[currency].locale)}`}
          </button>
        ))}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="budget-days">
          {Copy.personal.setupDuration}
        </label>
        <div className={`field__input-wrap${daysError ? ' field__input-wrap--error' : ''}`}>
          <span className="field__affix">
            <CalendarDays size={16} color="var(--color-on-surface-variant)" />
          </span>
          <input
            id="budget-days"
            className="field__input"
            type="text"
            inputMode="numeric"
            placeholder={Copy.personal.setupDurationPlaceholder}
            value={days}
            onChange={(e) => setDays(e.target.value.replace(/[^0-9]/g, ''))}
            maxLength={4}
          />
        </div>
        {daysError ? (
          <p className="field__error">Tiene que ser un número entero mayor a 0.</p>
        ) : (
          <p className="muted" style={{ fontSize: 12, marginLeft: Spacing.md, marginTop: 2 }}>
            {Copy.personal.setupDurationHelper}
          </p>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: Spacing.sm,
          marginTop: Spacing.sm,
        }}
      >
        {QUICK_DAYS.map((d) => (
          <button
            key={d}
            type="button"
            className="chip"
            onClick={() => setDays(String(d))}
          >
            {d} días
          </button>
        ))}
      </div>

      {showNameField ? (
        <div className="field">
          <label className="field__label" htmlFor="my-name">
            {Copy.personal.setupName}
          </label>
          <div className={`field__input-wrap${nameError ? ' field__input-wrap--error' : ''}`}>
            <input
              id="my-name"
              className="field__input"
              type="text"
              placeholder={Copy.personal.setupNamePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              autoCapitalize="words"
            />
          </div>
          {nameError ? <p className="field__error">Necesitamos cómo te llamamos.</p> : null}
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: Spacing.sm,
          marginTop: Spacing.lg,
        }}
      >
        {onCancel ? (
          <button type="button" className="btn btn--text" onClick={onCancel}>
            Cancelar
          </button>
        ) : null}
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {isOnboarding ? <Rocket size={16} /> : <Check size={16} />}
          {isOnboarding ? Copy.personal.setupCta : 'Guardar meta'}
        </button>
      </div>
    </form>
  );
}
