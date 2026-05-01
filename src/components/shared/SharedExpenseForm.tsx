import { Camera, CheckCircle2, Plus, PlusCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

import { CameraScanner } from '@/components/CameraScanner';
import { Copy } from '@/constants/copy';
import { Radius, Spacing } from '@/constants/theme';
import { CURRENCY_META, DEFAULT_CURRENCY, type Currency } from '@/types/currency';
import type { Member } from '@/types/shared';
import { parseAmount } from '@/utils/format';

type Props = {
  members: Member[];
  /** memberId del usuario actual — preseleccionado como pagador. */
  defaultPayerId?: string;
  currency?: Currency;
  onAdd: (input: { amount: number; reason: string; payerId: string }) => void | Promise<void>;
};

export function SharedExpenseForm({
  members,
  defaultPayerId,
  currency = DEFAULT_CURRENCY,
  onAdd,
}: Props) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [payerId, setPayerId] = useState<string>(defaultPayerId ?? members[0]?.id ?? '');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  // Si los miembros cambian (alguien se sumó/se fue) y el payerId quedó huérfano, lo reseteamos.
  useEffect(() => {
    if (!members.find((m) => m.id === payerId)) {
      setPayerId(defaultPayerId ?? members[0]?.id ?? '');
    }
  }, [members, payerId, defaultPayerId]);

  const parsedAmount = parseAmount(amount);
  const reasonValid = reason.trim().length > 0;
  const payerValid = Boolean(payerId);
  const amountError = touched && parsedAmount === null;
  const reasonError = touched && !reasonValid;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    if (parsedAmount === null || !reasonValid || !payerValid) return;
    setSubmitting(true);
    try {
      await onAdd({ amount: parsedAmount, reason, payerId });
      setAmount('');
      setReason('');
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
            style={{ background: 'var(--color-primary-container)' }}
          >
            <PlusCircle size={20} color="var(--color-primary)" />
          </span>
          <h3 className="card__title" style={{ flex: 1, fontSize: 16 }}>
            {Copy.shared.addExpenseTitle}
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
          <label className="field__label" htmlFor="se-amount">
            Monto
          </label>
          <div className={`field__input-wrap${amountError ? ' field__input-wrap--error' : ''}`}>
            <span className="field__affix">{CURRENCY_META[currency].symbol}</span>
            <input
              id="se-amount"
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

        <div className="field">
          <label className="field__label" htmlFor="se-reason">
            Motivo
          </label>
          <div className={`field__input-wrap${reasonError ? ' field__input-wrap--error' : ''}`}>
            <input
              id="se-reason"
              className="field__input"
              type="text"
              placeholder="ej: cena, super, nafta"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={50}
              autoCapitalize="sentences"
            />
          </div>
          {reasonError ? <p className="field__error">{Copy.errors.emptyReason}</p> : null}
        </div>

        <p
          style={{
            marginTop: Spacing.md,
            marginBottom: Spacing.sm,
            fontWeight: 700,
            fontSize: 13,
            color: 'var(--color-on-surface-variant)',
          }}
        >
          {Copy.shared.payerLabel}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: members.length > 2 ? 'repeat(2, 1fr)' : '1fr 1fr',
            gap: Spacing.sm,
          }}
        >
          {members.map((m) => (
            <PayerOption
              key={m.id}
              name={m.name}
              letter={m.name.charAt(0).toUpperCase()}
              color={m.color}
              selected={payerId === m.id}
              onPress={() => setPayerId(m.id)}
            />
          ))}
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--full"
          disabled={submitting || !payerValid}
          style={{ marginTop: Spacing.lg }}
        >
          <Plus size={16} /> Cargar gasto
        </button>
      </form>

      <CameraScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleScan}
      />
    </>
  );
}

function PayerOption({
  name,
  letter,
  color,
  selected,
  onPress,
}: {
  name: string;
  letter: string;
  color: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: Spacing.sm,
        padding: Spacing.md,
        borderRadius: Radius.lg,
        border: `2px solid ${selected ? color : 'var(--color-outline-variant)'}`,
        background: selected ? color : 'var(--color-surface)',
        color: selected ? '#FFFFFF' : 'var(--color-on-background)',
        textAlign: 'left',
        transition: 'background 0.15s ease, border-color 0.15s ease',
        minWidth: 0,
      }}
    >
      <span
        style={{
          width: 28,
          height: 28,
          borderRadius: Radius.pill,
          background: selected ? 'rgba(255,255,255,0.25)' : color,
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 13,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {letter}
      </span>
      <span
        style={{
          flex: 1,
          fontWeight: 700,
          fontSize: 13,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          minWidth: 0,
        }}
      >
        {name}
      </span>
      {selected ? <CheckCircle2 size={16} color="#FFFFFF" /> : null}
    </button>
  );
}
