import { ArrowLeftRight, ChevronRight, Trophy, Users, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { MainMenuCard } from '@/components/MainMenuCard';
import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing, gradient } from '@/constants/theme';

export function HomeScreen() {
  const navigate = useNavigate();

  return (
    <main className="screen" style={{ display: 'flex', flexDirection: 'column', gap: Spacing.lg }}>
      <header style={{ display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: Spacing.sm,
            marginBottom: Spacing.sm,
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: Radius.md,
              background: Palette.indigo[600],
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Zap size={18} color="#FFFFFF" />
          </span>
          <h1
            style={{
              fontWeight: 800,
              letterSpacing: 0.3,
              fontSize: 18,
              color: 'var(--color-on-background)',
            }}
          >
            {Copy.app.name}
          </h1>
        </div>

        <h2
          style={{
            fontWeight: 800,
            lineHeight: 1.15,
            marginTop: Spacing.xs,
            color: 'var(--color-on-background)',
            fontSize: 30,
          }}
        >
          {Copy.home.pickMode}
        </h2>

        <p className="muted" style={{ fontSize: 14 }}>
          {Copy.app.tagline}
        </p>
      </header>

      <button
        type="button"
        onClick={() => navigate('/converter')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: Spacing.md,
          padding: Spacing.lg,
          textAlign: 'left',
          width: '100%',
          cursor: 'pointer',
          border: 'none',
          borderRadius: Radius.xl,
          background: gradient(Palette.amber[500], Palette.amber[700]),
          color: '#FFFFFF',
          boxShadow: '0 12px 24px -8px rgba(180, 83, 9, 0.35)',
        }}
        aria-label={Copy.cards.converter.cta}
      >
        <span
          style={{
            width: 44,
            height: 44,
            borderRadius: Radius.md,
            background: 'rgba(255,255,255,0.22)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ArrowLeftRight size={20} color="#FFFFFF" />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 800, fontSize: 16, color: '#FFFFFF' }}>
            {Copy.cards.converter.title}
          </p>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.9)', marginTop: 4 }}>
            {Copy.cards.converter.subtitle}
          </p>
        </div>
        <ChevronRight size={22} color="rgba(255,255,255,0.85)" />
      </button>

      <section style={{ display: 'flex', flexDirection: 'column', gap: Spacing.lg }}>
        <MainMenuCard
          title={Copy.cards.personal.title}
          subtitle={Copy.cards.personal.subtitle}
          cta={Copy.cards.personal.cta}
          Icon={Trophy}
          gradient={[Palette.indigo[500], Palette.indigo[700]]}
          onPress={() => navigate('/personal')}
        />

        <MainMenuCard
          title={Copy.cards.shared.title}
          subtitle={Copy.cards.shared.subtitle}
          cta={Copy.cards.shared.cta}
          Icon={Users}
          gradient={[Palette.emerald[500], Palette.emerald[700]]}
          onPress={() => navigate('/shared')}
        />
      </section>
    </main>
  );
}
