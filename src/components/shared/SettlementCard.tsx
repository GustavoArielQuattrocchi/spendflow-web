import { ArrowLeftRight, ArrowRight, CheckCircle2 } from 'lucide-react';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing, gradient } from '@/constants/theme';
import type { Currency } from '@/types/currency';
import type { Member, Settlement } from '@/types/shared';
import { formatCurrency } from '@/utils/format';

type Props = {
  settlement: Settlement;
  members: Member[];
  currency: Currency;
};

export function SettlementCard({ settlement, members, currency }: Props) {
  const { isSettled, transfers, total, fairShare, totals } = settlement;
  const memberById = new Map(members.map((m) => [m.id, m]));

  const grad: readonly [string, string] = isSettled
    ? [Palette.emerald[500], Palette.emerald[700]]
    : [Palette.rose[500], Palette.rose[700]];

  return (
    <section
      style={{
        background: gradient(grad[0], grad[1]),
        padding: Spacing.xl,
        borderRadius: Radius.xl,
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        gap: Spacing.lg,
        boxShadow: '0 12px 24px -8px rgba(15, 23, 42, 0.25)',
      }}
    >
      <div>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(255,255,255,0.18)',
            padding: '6px 12px',
            borderRadius: Radius.pill,
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          {isSettled ? <CheckCircle2 size={14} /> : <ArrowLeftRight size={14} />}
          {Copy.shared.settlementTitle}
        </span>
      </div>

      {isSettled ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
          <h2 style={{ fontWeight: 800, fontSize: 26 }}>{Copy.shared.settled}</h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>{Copy.shared.settledSub}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
          <h2 style={{ fontWeight: 800, fontSize: 22, lineHeight: 1.25 }}>
            {transfers.length === 1
              ? '1 transferencia para quedar a mano:'
              : `${transfers.length} transferencias para quedar a mano:`}
          </h2>

          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: Spacing.sm,
            }}
          >
            {transfers.map((t, idx) => {
              const from = memberById.get(t.fromId);
              const to = memberById.get(t.toId);
              return (
                <li
                  key={`${t.fromId}-${t.toId}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: Spacing.sm,
                    background: 'rgba(255,255,255,0.15)',
                    padding: `${Spacing.sm}px ${Spacing.md}px`,
                    borderRadius: Radius.lg,
                  }}
                >
                  <Avatar
                    letter={(from?.name ?? '?').charAt(0).toUpperCase()}
                    color={from?.color ?? Palette.indigo[500]}
                    size={32}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontWeight: 700,
                        fontSize: 14,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      <span style={{ fontWeight: 900 }}>{from?.name ?? '?'}</span> → {to?.name ?? '?'}
                    </p>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>
                      {formatCurrency(t.amount, currency)}
                    </p>
                  </div>
                  <ArrowRight size={18} color="rgba(255,255,255,0.85)" />
                  <Avatar
                    letter={(to?.name ?? '?').charAt(0).toUpperCase()}
                    color={to?.color ?? Palette.emerald[500]}
                    size={32}
                  />
                </li>
              );
            })}
          </ul>

          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: Spacing.xs }}>
            {Copy.shared.debtSub}
          </p>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: Radius.lg,
          padding: Spacing.md,
          gap: Spacing.md,
        }}
      >
        <Stat label={Copy.shared.totalSpent} value={formatCurrency(total, currency)} />
        <div style={{ width: 1, background: 'rgba(255,255,255,0.25)' }} />
        <Stat label={Copy.shared.fairShare} value={formatCurrency(fairShare, currency)} />
      </div>

      <ul
        style={{
          listStyle: 'none',
          padding: 0,
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: Spacing.sm,
        }}
      >
        {members.map((m) => (
          <li
            key={m.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: Spacing.sm,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                background: m.color,
                flexShrink: 0,
              }}
            />
            <p
              style={{
                flex: 1,
                color: 'rgba(255,255,255,0.85)',
                fontSize: 13,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Pagó {m.name}
            </p>
            <p style={{ color: '#FFFFFF', fontWeight: 700, fontSize: 14 }}>
              {formatCurrency(totals[m.id] ?? 0, currency)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Avatar({ letter, color, size = 40 }: { letter: string; color: string; size?: number }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: Radius.pill,
        background: color,
        border: '2px solid rgba(255,255,255,0.5)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#FFFFFF',
        fontWeight: 800,
        fontSize: size >= 40 ? 16 : 13,
        flexShrink: 0,
      }}
    >
      {letter}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ flex: 1 }}>
      <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>{label}</p>
      <p style={{ color: '#FFFFFF', fontWeight: 800, fontSize: 16, marginTop: 2 }}>{value}</p>
    </div>
  );
}
