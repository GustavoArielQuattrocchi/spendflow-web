import { ArrowRight, type LucideIcon } from 'lucide-react';
import { memo } from 'react';

import { Radius, Spacing, gradient } from '@/constants/theme';

export type MainMenuCardProps = {
  title: string;
  subtitle: string;
  cta: string;
  Icon: LucideIcon;
  gradient: readonly [string, string];
  onPress: () => void;
};

function MainMenuCardBase({
  title,
  subtitle,
  cta,
  Icon,
  gradient: colors,
  onPress,
}: MainMenuCardProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      style={{
        background: gradient(colors[0], colors[1]),
        borderRadius: Radius.xl,
        padding: Spacing.xl,
        minHeight: 180,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        textAlign: 'left',
        color: '#FFFFFF',
        boxShadow: '0 12px 24px -8px rgba(15, 23, 42, 0.25)',
        width: '100%',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: Radius.lg,
          background: 'rgba(255,255,255,0.18)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={36} color="#FFFFFF" />
      </div>

      <div style={{ marginTop: Spacing.lg }}>
        <h3 style={{ fontWeight: 800, fontSize: 22, letterSpacing: 0.2 }}>{title}</h3>
        <p style={{ color: 'rgba(255,255,255,0.92)', marginTop: 4, fontSize: 14 }}>{subtitle}</p>
      </div>

      <div
        style={{
          marginTop: Spacing.lg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontWeight: 700, fontSize: 14 }}>{cta}</span>
        <span
          style={{
            width: 32,
            height: 32,
            borderRadius: Radius.pill,
            background: 'rgba(255,255,255,0.22)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ArrowRight size={14} color="#FFFFFF" />
        </span>
      </div>
    </button>
  );
}

export const MainMenuCard = memo(MainMenuCardBase);
