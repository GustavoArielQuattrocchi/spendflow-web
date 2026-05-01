import { Inbox, List, X } from 'lucide-react';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing } from '@/constants/theme';
import type { Currency } from '@/types/currency';
import type { Member, SharedExpense } from '@/types/shared';
import { formatCurrency, formatRelativeTime } from '@/utils/format';

type Props = {
  expenses: SharedExpense[];
  members: Member[];
  currency: Currency;
  onRemove: (id: string) => void;
};

export function SharedExpenseList({ expenses, members, currency, onRemove }: Props) {
  const memberById = new Map(members.map((m) => [m.id, m]));

  return (
    <section className="card">
      <header className="card__header">
        <span className="card__icon-wrap" style={{ background: 'var(--color-secondary-container)' }}>
          <List size={16} color="var(--color-secondary)" />
        </span>
        <h3 className="card__title" style={{ flex: 1, fontSize: 16 }}>
          {Copy.shared.historyTitle}
        </h3>
        {expenses.length > 0 ? (
          <span
            style={{
              padding: '2px 10px',
              borderRadius: Radius.pill,
              background: 'var(--color-surface-variant)',
              color: 'var(--color-on-surface-variant)',
              fontSize: 12,
              fontWeight: 700,
              minWidth: 24,
              textAlign: 'center',
            }}
          >
            {expenses.length}
          </span>
        ) : null}
      </header>

      {expenses.length === 0 ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: Spacing.sm,
            padding: `${Spacing.xl}px 0`,
          }}
        >
          <Inbox size={28} color="var(--color-outline)" />
          <p className="muted" style={{ textAlign: 'center', fontSize: 14 }}>
            {Copy.shared.emptyHistory}
          </p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {expenses.map((expense, index) => (
            <Row
              key={expense.id}
              expense={expense}
              payer={memberById.get(expense.payerId)}
              currency={currency}
              onRemove={onRemove}
              isLast={index === expenses.length - 1}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function Row({
  expense,
  payer,
  currency,
  onRemove,
  isLast,
}: {
  expense: SharedExpense;
  payer: Member | undefined;
  currency: Currency;
  onRemove: (id: string) => void;
  isLast: boolean;
}) {
  const payerName = payer?.name ?? '???';
  const payerColor = payer?.color ?? Palette.neutral[500];

  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: Spacing.md,
        padding: `${Spacing.md}px 0`,
        borderBottom: !isLast ? '1px solid var(--color-outline-variant)' : 'none',
      }}
    >
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: Radius.pill,
          background: payerColor,
          color: '#FFFFFF',
          fontWeight: 800,
          fontSize: 16,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {payerName.charAt(0).toUpperCase()}
      </span>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontWeight: 600,
            color: 'var(--color-on-background)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {expense.reason}
        </p>
        <p className="muted" style={{ fontSize: 12 }}>
          Pagó {payerName} · {formatRelativeTime(expense.createdAt)}
        </p>
      </div>

      <span style={{ fontWeight: 800, color: payerColor, fontSize: 16 }}>
        {formatCurrency(expense.amount, currency)}
      </span>

      <button
        type="button"
        className="icon-btn"
        onClick={() => onRemove(expense.id)}
        aria-label={`Borrar gasto ${expense.reason}`}
        style={{ width: 32, height: 32 }}
      >
        <X size={16} />
      </button>
    </li>
  );
}
