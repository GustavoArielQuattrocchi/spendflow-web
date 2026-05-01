import { Cloud, CloudOff, KeyRound, Plus, Target } from 'lucide-react';
import { useState } from 'react';

import { BudgetSetup } from '@/components/personal/BudgetSetup';
import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing } from '@/constants/theme';
import type { Currency } from '@/types/currency';
import { normalizeRoomCode } from '@/services/sync';

type Mode = 'choose' | 'create' | 'join';

type Props = {
  cloudAvailable: boolean;
  onCreate: (input: {
    amount: number;
    durationDays: number | null;
    name: string;
    currency: Currency;
  }) => Promise<void>;
  onJoin: (code: string, displayName: string) => Promise<void>;
};

export function PersonalOnboarding({ cloudAvailable, onCreate, onJoin }: Props) {
  const [mode, setMode] = useState<Mode>('choose');

  if (mode === 'create') {
    return (
      <BudgetSetup
        variant="onboarding"
        showNameField
        onSubmit={async (input) => {
          await onCreate(input);
        }}
        onCancel={() => setMode('choose')}
      />
    );
  }

  if (mode === 'join') {
    return (
      <JoinPersonalForm
        cloudAvailable={cloudAvailable}
        onBack={() => setMode('choose')}
        onJoin={onJoin}
      />
    );
  }

  return (
    <ChooseMode
      cloudAvailable={cloudAvailable}
      onCreate={() => setMode('create')}
      onJoin={() => setMode('join')}
    />
  );
}

function ChooseMode({
  cloudAvailable,
  onCreate,
  onJoin,
}: {
  cloudAvailable: boolean;
  onCreate: () => void;
  onJoin: () => void;
}) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: Spacing.lg }}>
      <div className="card">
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
        <h2 className="card__title">{Copy.personal.chooseTitle}</h2>
        <p className="card__subtitle">{Copy.personal.chooseSubtitle}</p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: Spacing.sm,
            marginTop: Spacing.lg,
          }}
        >
          <button type="button" className="btn btn--primary btn--full" onClick={onCreate}>
            <Plus size={16} /> {Copy.personal.chooseCreate}
          </button>
          <button type="button" className="btn btn--outlined btn--full" onClick={onJoin}>
            <KeyRound size={16} /> {Copy.personal.chooseJoin}
          </button>
        </div>
      </div>

      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: Spacing.md,
          padding: Spacing.lg,
        }}
      >
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: Radius.md,
            background: cloudAvailable ? Palette.emerald[100] : Palette.amber[400],
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {cloudAvailable ? (
            <Cloud size={18} color={Palette.emerald[700]} />
          ) : (
            <CloudOff size={18} color="#FFFFFF" />
          )}
        </span>
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--color-on-background)' }}>
            {cloudAvailable ? 'Sync en la nube activo' : 'Modo solo-local'}
          </p>
          <p className="muted" style={{ fontSize: 12 }}>
            {cloudAvailable
              ? 'Si compartís el código, otra persona puede sumarse al mismo reto y ven todo en tiempo real.'
              : 'Configurá las variables VITE_FIREBASE_* en .env.local para sincronizar con otras personas.'}
          </p>
        </div>
      </div>
    </section>
  );
}

function JoinPersonalForm({
  cloudAvailable,
  onBack,
  onJoin,
}: {
  cloudAvailable: boolean;
  onBack: () => void;
  onJoin: (code: string, displayName: string) => Promise<void>;
}) {
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalized = normalizeRoomCode(code);
  const codeValid = normalized.length >= 6;
  const nameValid = displayName.trim().length > 0;
  const canSubmit = codeValid && nameValid;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    setError(null);
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onJoin(normalized, displayName);
    } catch (err) {
      setError((err as Error)?.message ?? 'No pudimos sumarte al reto');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="card__title">{Copy.personal.joinTitle}</h2>
      <p className="card__subtitle">{Copy.personal.joinSubtitle}</p>

      {!cloudAvailable ? (
        <div
          style={{
            background: 'var(--color-tertiary-container)',
            color: 'var(--color-on-tertiary-container)',
            padding: Spacing.md,
            borderRadius: Radius.lg,
            marginTop: Spacing.md,
            fontSize: 13,
          }}
        >
          ⚠️ Firebase no está configurado en este dispositivo. No vas a poder unirte a un reto
          remoto sin sync activo.
        </div>
      ) : null}

      <div className="field">
        <label className="field__label" htmlFor="join-personal-code">
          Código del reto
        </label>
        <div
          className={`field__input-wrap${touched && !codeValid ? ' field__input-wrap--error' : ''}`}
        >
          <input
            id="join-personal-code"
            className="field__input"
            type="text"
            placeholder="Ej: A7XK29MP"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            maxLength={12}
            style={{ letterSpacing: 4, fontFamily: 'ui-monospace, monospace', fontSize: 18 }}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="join-personal-name">
          Tu nombre
        </label>
        <div
          className={`field__input-wrap${touched && !nameValid ? ' field__input-wrap--error' : ''}`}
        >
          <input
            id="join-personal-name"
            className="field__input"
            type="text"
            placeholder={Copy.personal.setupNamePlaceholder}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={20}
            autoCapitalize="words"
          />
        </div>
      </div>

      {error ? (
        <p className="field__error" style={{ marginTop: Spacing.sm }}>
          {error}
        </p>
      ) : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: Spacing.sm,
          marginTop: Spacing.lg,
        }}
      >
        <button type="button" className="btn btn--text" onClick={onBack}>
          Volver
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting || !canSubmit}>
          <KeyRound size={16} /> {Copy.personal.joinCta}
        </button>
      </div>
    </form>
  );
}
