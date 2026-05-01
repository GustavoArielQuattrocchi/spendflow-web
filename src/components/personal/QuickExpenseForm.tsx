import { Camera, MinusCircle, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

import { CameraScanner } from '@/components/CameraScanner';
import { Copy } from '@/constants/copy';
import { Radius, Spacing } from '@/constants/theme';
import { CURRENCY_META, DEFAULT_CURRENCY, type Currency } from '@/types/currency';
import type { Member } from '@/types/shared';
import { parseAmount } from '@/utils/format';

type Props = {
  members: Member[];
  defaultPayerId: string;
  currency?: Currency;
  onAdd: (amount: number, reason: string, payerId: string) => void | Promise<void>;
};

export function QuickExpenseForm({
  members,
  defaultPayerId,
  currency = DEFAULT_CURRENCY,
  onAdd,
}: Props) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [payerId, setPayerId] = useState(defaultPayerId);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  // Si cambia la lista de members o el default, reseteamos el selector si quedó inválido.
  useEffect(() => {
    if (!members.some((m) => m.id === payerId)) {
      setPayerId(defaultPayerId);
    }
  }, [members, payerId, defaultPayerId]);

  const parsedAmount = parseAmount(amount);
  const reasonValid = reason.trim().length > 0;
  const amountError = touched && parsedAmount === null;
  const reasonError = touched && !reasonValid;
  const showPayerSelector = members.length >= 2;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    if (parsedAmount === null || !reasonValid) return;
    setSubmitting(true);
    try {
      await onAdd(parsedAmount, reason, payerId);
      setAmount('');
      setReason('');
      setPayerId(defaultPayerId);
      setTouched(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleScan = (code: string) => {
    setReason((prev) => (prev ? prev : code));
    setScannerOpen(false);
  };

  return (
    <>
      <form className="card" onSubmit={handleSubmit}>
        <header className="card__header">
          <span
            className="card__icon-wrap"
            style={{ background: 'var(--color-tertiary-container)' }}
          >
            <MinusCircle size={20} color="var(--color-tertiary)" />
          </span>
          <h3 className="card__title" style={{ fontSize: 16 }}>
            {Copy.personal.addExpenseTitle}
          </h3>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setScannerOpen(true)}
            aria-label="Escanear código"
          >
            <Camera size={18} />
          </button>
        </header>

        <div className="field">
          <label className="field__label" htmlFor="qe-amount">
            Monto
          </label>
          <div className={`field__input-wrap${amountError ? ' field__input-wrap--error' : ''}`}>
            <span className="field__affix">{CURRENCY_META[currency].symbol}</span>
            <input
              id="qe-amount"
              className="field__input"
              type="text"
              inputMode="decimal"
              placeholder={Copy.personal.amountPlaceholder}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          {amountError ? <p className="field__error">{Copy.errors.invalidAmount}</p> : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="qe-reason">
            Motivo
          </label>
          <div className={`field__input-wrap${reasonError ? ' field__input-wrap--error' : ''}`}>
            <input
              id="qe-reason"
              className="field__input"
              type="text"
              placeholder={Copy.personal.reasonPlaceholder}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={50}
              autoCapitalize="sentences"
            />
          </div>
          {reasonError ? <p className="field__error">{Copy.errors.emptyReason}</p> : null}
        </div>

        {showPayerSelector ? (
          <div className="field">
            <label className="field__label">{Copy.personal.payerLabel}</label>
            <div
              role="radiogroup"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: Spacing.sm,
              }}
            >
              {members.map((m) => {
                const selected = m.id === payerId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPayerId(m.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 14px',
                      borderRadius: Radius.pill,
                      border: `1px solid ${selected ? m.color : 'var(--color-outline-variant)'}`,
                      background: selected ? `${m.color}1A` : 'var(--color-surface)',
                      color: selected ? m.color : 'var(--color-on-surface-variant)',
                      fontWeight: selected ? 800 : 600,
                      fontSize: 13,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        background: m.color,
                      }}
                    />
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: Spacing.md,
          }}
        >
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
            style={{ borderRadius: Radius.pill }}
          >
            <Plus size={16} /> {Copy.personal.addCta}
          </button>
        </div>
      </form>

      <CameraScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleScan}
      />
    </>
  );
}
