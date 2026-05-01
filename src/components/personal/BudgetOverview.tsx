import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Pencil,
  Sun,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing, gradient } from '@/constants/theme';
import type { Currency } from '@/types/currency';
import type { DailyBreakdown, MemberBreakdown } from '@/types/personal';
import { formatCurrency } from '@/utils/format';

type Props = {
  budget: number;
  totalSpent: number;
  remaining: number;
  progress: number;
  isLowBudget: boolean;
  isOverBudget: boolean;
  daily: DailyBreakdown;
  byMember: MemberBreakdown[];
  currency: Currency;
  onEdit: () => void;
};

export function BudgetOverview({
  budget,
  totalSpent,
  remaining,
  progress,
  isLowBudget,
  isOverBudget,
  daily,
  byMember,
  currency,
  onEdit,
}: Props) {
  const status: { label: string; color: string; Icon: LucideIcon } = isOverBudget
    ? { label: Copy.personal.progressOver, color: Palette.rose[500], Icon: AlertTriangle }
    : isLowBudget
      ? { label: Copy.personal.progressLow, color: Palette.rose[500], Icon: AlertCircle }
      : { label: Copy.personal.progressOk, color: Palette.emerald[500], Icon: CheckCircle2 };

  const grad: readonly [string, string] =
    isOverBudget || isLowBudget
      ? [Palette.rose[500], Palette.rose[700]]
      : [Palette.indigo[500], Palette.indigo[700]];

  const remainingDisplay = remaining < 0 ? 0 : remaining;
  const overBy = remaining < 0 ? Math.abs(remaining) : 0;
  const StatusIcon = status.Icon;

  const showDailyStrip = daily.totalDays != null;
  const showTodayCard = daily.totalDays != null && daily.todayBudget != null;
  const todayProgress =
    daily.todayBudget && daily.todayBudget > 0
      ? Math.min(daily.todaySpent / daily.todayBudget, 1)
      : 0;

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: Spacing.md }}>
      <div
        style={{
          background: gradient(grad[0], grad[1]),
          padding: Spacing.xl,
          borderRadius: Radius.xl,
          color: '#FFFFFF',
          boxShadow: '0 12px 24px -8px rgba(15, 23, 42, 0.25)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: Spacing.lg,
          }}
        >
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
            <Target size={14} color="#FFFFFF" />
            {Copy.personal.budgetLabel}
          </span>

          <button
            type="button"
            onClick={onEdit}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,0.18)',
              padding: '6px 12px',
              borderRadius: Radius.pill,
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            <Pencil size={13} color="#FFFFFF" /> Editar
          </button>
        </div>

        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>
          {Copy.personal.remainingLabel}
        </p>
        <p style={{ fontWeight: 800, fontSize: 36, letterSpacing: -0.5, marginTop: 2 }}>
          {formatCurrency(remainingDisplay, currency)}
        </p>

        {overBy > 0 ? (
          <p style={{ color: '#FFFFFF', fontWeight: 700, fontSize: 13, marginTop: 2 }}>
            Te pasaste por {formatCurrency(overBy, currency)}
          </p>
        ) : (
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>
            de {formatCurrency(budget, currency)} de meta
          </p>
        )}

        <div
          style={{
            marginTop: Spacing.lg,
            display: 'flex',
            flexDirection: 'column',
            gap: Spacing.sm,
          }}
        >
          <div
            className="progress"
            role="progressbar"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress__fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'rgba(255,255,255,0.85)',
              fontSize: 12,
            }}
          >
            <span>{Math.round(progress * 100)}% usado</span>
            <span>{formatCurrency(totalSpent, currency)} gastado</span>
          </div>
        </div>

        {showDailyStrip ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: Spacing.sm,
              marginTop: Spacing.lg,
            }}
          >
            <DailyStat
              Icon={CalendarDays}
              label={Copy.personal.daysRemaining}
              value={
                daily.daysRemaining != null
                  ? `${daily.daysRemaining} de ${daily.totalDays}`
                  : '—'
              }
            />
            <DailyStat
              Icon={TrendingUp}
              label={Copy.personal.perDayBudget}
              value={
                daily.perDayRemaining != null
                  ? formatCurrency(daily.perDayRemaining, currency)
                  : '—'
              }
            />
          </div>
        ) : null}
      </div>

      <div
        style={{
          alignSelf: 'flex-start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: Spacing.sm,
          padding: `${Spacing.sm}px ${Spacing.lg}px`,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-outline-variant)',
          borderRadius: Radius.pill,
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <span
          style={{
            width: 22,
            height: 22,
            borderRadius: Radius.pill,
            background: status.color,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <StatusIcon size={12} color="#FFFFFF" />
        </span>
        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-on-background)' }}>
          {status.label}
        </span>
      </div>

      {showTodayCard ? (
        <TodayCard
          todaySpent={daily.todaySpent}
          todayBudget={daily.todayBudget!}
          onTrack={daily.isOnTrackToday}
          progress={todayProgress}
          currency={currency}
        />
      ) : null}

      {byMember.length >= 2 ? (
        <MembersBreakdown items={byMember} totalSpent={totalSpent} currency={currency} />
      ) : null}
    </section>
  );
}

function DailyStat({
  Icon,
  label,
  value,
}: {
  Icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.15)',
        borderRadius: Radius.md,
        padding: Spacing.md,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          color: 'rgba(255,255,255,0.85)',
          fontSize: 12,
        }}
      >
        <Icon size={12} color="rgba(255,255,255,0.85)" />
        {label}
      </div>
      <p style={{ color: '#FFFFFF', fontWeight: 800, fontSize: 16, marginTop: 4 }}>{value}</p>
    </div>
  );
}

function TodayCard({
  todaySpent,
  todayBudget,
  onTrack,
  progress,
  currency,
}: {
  todaySpent: number;
  todayBudget: number;
  onTrack: boolean;
  progress: number;
  currency: Currency;
}) {
  const accent = onTrack ? 'var(--color-secondary)' : 'var(--color-error)';
  const fillBg = onTrack ? Palette.emerald[500] : Palette.rose[500];

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: Spacing.sm,
        padding: Spacing.lg,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: Spacing.sm }}>
        <span
          className="card__icon-wrap"
          style={{ background: 'var(--color-secondary-container)' }}
        >
          <Sun size={18} color={accent} />
        </span>
        <p
          style={{
            fontWeight: 700,
            fontSize: 14,
            color: 'var(--color-on-background)',
            flex: 1,
          }}
        >
          {Copy.personal.todayBudget}: {formatCurrency(todayBudget, currency)}
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: Spacing.sm,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 8,
            background: 'var(--color-surface-variant)',
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.round(progress * 100)}%`,
              height: '100%',
              background: fillBg,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: accent, minWidth: 0 }}>
          {Copy.personal.todaySpent} {formatCurrency(todaySpent, currency)}
        </span>
      </div>
    </div>
  );
}

function MembersBreakdown({
  items,
  totalSpent,
  currency,
}: {
  items: MemberBreakdown[];
  totalSpent: number;
  currency: Currency;
}) {
  return (
    <div className="card" style={{ padding: Spacing.lg, display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
      <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-on-background)' }}>
        Quién gastó qué
      </p>
      {items.map((it) => {
        const pct = totalSpent > 0 ? (it.spent / totalSpent) * 100 : 0;
        return (
          <div key={it.member.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: Spacing.sm }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  background: it.member.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  flex: 1,
                  fontSize: 13,
                  color: 'var(--color-on-background)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {it.member.name}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-on-background)' }}>
                {formatCurrency(it.spent, currency)}
              </span>
            </div>
            <div
              style={{
                height: 4,
                background: 'var(--color-surface-variant)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.round(pct)}%`,
                  height: '100%',
                  background: it.member.color,
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
