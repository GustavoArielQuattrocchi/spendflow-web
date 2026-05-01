import { Inbox, List, ShoppingBag, X } from 'lucide-react';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing } from '@/constants/theme';
import type { Currency } from '@/types/currency';
import type { PersonalExpense as Expense } from '@/types/personal';
import type { Member } from '@/types/shared';
import { formatCurrency, formatRelativeTime } from '@/utils/format';

type Props = {
  expenses: Expense[];
  members: Member[];
  currency: Currency;
  onRemove: (id: string) => void;
};

export function ExpenseList({ expenses, members, currency, onRemove }: Props) {
  const memberById = new Map(members.map((m) => [m.id, m]));
  const showPayer = members.length >= 2;

  return (
    <section className="card">
      <header className="card__header">
        <span className="card__icon-wrap" style={{ background: 'var(--color-secondary-container)' }}>
          <List size={16} color="var(--color-secondary)" />
        </span>
        <h3 className="card__title" style={{ flex: 1, fontSize: 16 }}>
          {Copy.personal.historyTitle}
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
            {Copy.personal.emptyHistory}
          </p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {expenses.map((expense, index) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              payer={memberById.get(expense.payerId)}
              showPayer={showPayer}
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

function ExpenseRow({
  expense,
  payer,
  showPayer,
  currency,
  onRemove,
  isLast,
}: {
  expense: Expense;
  payer: Member | undefined;
  showPayer: boolean;
  currency: Currency;
  onRemove: (id: string) => void;
  isLast: boolean;
}) {
  const payerColor = payer?.color ?? Palette.neutral[400];
  const payerName = payer?.name ?? '???';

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
      {showPayer ? (
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: Radius.pill,
            background: payerColor,
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: 15,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
          title={`Pagó ${payerName}`}
        >
          {payerName.charAt(0).toUpperCase()}
        </span>
      ) : (
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: Radius.md,
            background: 'var(--color-tertiary-container)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ShoppingBag size={16} color="var(--color-tertiary)" />
        </span>
      )}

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
          {showPayer ? `Pagó ${payerName} · ` : ''}
          {formatRelativeTime(expense.createdAt)}
        </p>
      </div>

      <span style={{ fontWeight: 800, color: 'var(--color-tertiary)', fontSize: 16 }}>
        −{formatCurrency(expense.amount, currency)}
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
