import { Cloud, CloudOff, Handshake, KeyRound, Plus, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';

import { CurrencyChooser } from '@/components/CurrencyChooser';
import { Copy } from '@/constants/copy';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { normalizeRoomCode } from '@/services/sync';
import { DEFAULT_CURRENCY, type Currency } from '@/types/currency';

type Mode = 'choose' | 'create' | 'join';

type Props = {
  cloudAvailable: boolean;
  onCreate: (memberNames: string[], currency: Currency) => Promise<string>;
  onJoin: (code: string, displayName: string) => Promise<void>;
};

export function GroupOnboarding({ cloudAvailable, onCreate, onJoin }: Props) {
  const [mode, setMode] = useState<Mode>('choose');

  if (mode === 'choose') {
    return (
      <ChooseMode
        cloudAvailable={cloudAvailable}
        onCreate={() => setMode('create')}
        onJoin={() => setMode('join')}
      />
    );
  }

  if (mode === 'create') {
    return <CreateGroupForm onBack={() => setMode('choose')} onCreate={onCreate} />;
  }

  return (
    <JoinGroupForm
      cloudAvailable={cloudAvailable}
      onBack={() => setMode('choose')}
      onJoin={onJoin}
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
            background: 'var(--color-secondary-container)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: Spacing.sm,
          }}
        >
          <Handshake size={28} color="var(--color-secondary)" />
        </div>
        <h2 className="card__title">{Copy.shared.setupTitle}</h2>
        <p className="card__subtitle">{Copy.shared.setupSubtitle}</p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: Spacing.sm,
            marginTop: Spacing.lg,
          }}
        >
          <button type="button" className="btn btn--primary btn--full" onClick={onCreate}>
            <Plus size={16} /> Crear grupo nuevo
          </button>
          <button type="button" className="btn btn--outlined btn--full" onClick={onJoin}>
            <KeyRound size={16} /> Unirme con un código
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
              ? 'Los gastos se sincronizan automáticamente entre todos los miembros del grupo.'
              : 'Configurá las variables VITE_FIREBASE_* en .env.local para sincronizar con otras personas.'}
          </p>
        </div>
      </div>
    </section>
  );
}

function CreateGroupForm({
  onBack,
  onCreate,
}: {
  onBack: () => void;
  onCreate: (memberNames: string[], currency: Currency) => Promise<string>;
}) {
  const [myName, setMyName] = useState('');
  const [otherNames, setOtherNames] = useState<string[]>(['']);
  const [currency, setCurrency] = useState<Currency>(DEFAULT_CURRENCY);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const allNames = [myName, ...otherNames].map((n) => n.trim());
  const validCount = allNames.filter((n) => n.length > 0).length;
  const canSubmit = validCount >= 2;

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const code = await onCreate(allNames.filter((n) => n.length > 0), currency);
      setCreatedCode(code);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdCode) {
    return <ShareCodeView code={createdCode} />;
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="card__title">Crear grupo nuevo</h2>
      <p className="card__subtitle">
        Cargá los nombres de todas las personas. Después se les comparte el código del grupo.
      </p>

      <div style={{ marginTop: Spacing.sm }}>
        <CurrencyChooser value={currency} onChange={setCurrency} />
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: Spacing.md,
          marginTop: Spacing.md,
        }}
      >
        <Avatar letter="1" color={Palette.indigo[500]} />
        <div style={{ flex: 1 }}>
          <label className="field__label" htmlFor="my-name">
            Tu nombre
          </label>
          <div
            className={`field__input-wrap${touched && !myName.trim() ? ' field__input-wrap--error' : ''}`}
          >
            <input
              id="my-name"
              className="field__input"
              type="text"
              placeholder="Ej: Yo"
              value={myName}
              onChange={(e) => setMyName(e.target.value)}
              maxLength={20}
              autoCapitalize="words"
            />
          </div>
        </div>
      </div>

      {otherNames.map((name, idx) => (
        <div
          key={idx}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: Spacing.md,
            marginTop: Spacing.md,
          }}
        >
          <Avatar letter={String(idx + 2)} color={pickAvatarColor(idx + 1)} />
          <div style={{ flex: 1 }}>
            <label className="field__label" htmlFor={`other-${idx}`}>
              Persona {idx + 2}
            </label>
            <div className="field__input-wrap">
              <input
                id={`other-${idx}`}
                className="field__input"
                type="text"
                placeholder="Ej: Mati, Caro, Lucas"
                value={name}
                onChange={(e) => {
                  const next = [...otherNames];
                  next[idx] = e.target.value;
                  setOtherNames(next);
                }}
                maxLength={20}
                autoCapitalize="words"
              />
            </div>
          </div>
          {otherNames.length > 1 ? (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setOtherNames(otherNames.filter((_, i) => i !== idx))}
              aria-label="Quitar persona"
            >
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>
      ))}

      <button
        type="button"
        className="btn btn--outlined"
        onClick={() => setOtherNames([...otherNames, ''])}
        style={{ marginTop: Spacing.md, alignSelf: 'flex-start' }}
      >
        <UserPlus size={16} /> Agregar persona
      </button>

      {touched && !canSubmit ? (
        <p className="field__error" style={{ marginTop: Spacing.sm }}>
          Necesitamos al menos 2 personas para crear el grupo.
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
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <Handshake size={16} /> Crear grupo
        </button>
      </div>
    </form>
  );
}

function JoinGroupForm({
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
      setError((err as Error)?.message ?? 'No pudimos sumarte al grupo');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="card__title">Unirme a un grupo</h2>
      <p className="card__subtitle">Pegá el código que te compartieron por WhatsApp/mensaje.</p>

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
          ⚠️ Firebase no está configurado en este dispositivo. Vas a poder ver el grupo
          pero los gastos no se van a sincronizar con los demás.
        </div>
      ) : null}

      <div className="field">
        <label className="field__label" htmlFor="join-code">
          Código del grupo
        </label>
        <div className={`field__input-wrap${touched && !codeValid ? ' field__input-wrap--error' : ''}`}>
          <input
            id="join-code"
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
        <label className="field__label" htmlFor="join-name">
          Tu nombre
        </label>
        <div className={`field__input-wrap${touched && !nameValid ? ' field__input-wrap--error' : ''}`}>
          <input
            id="join-name"
            className="field__input"
            type="text"
            placeholder="Como te van a ver"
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
          <KeyRound size={16} /> Sumarme
        </button>
      </div>
    </form>
  );
}

function ShareCodeView({ code }: { code: string }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: Radius.lg,
          background: 'var(--color-secondary-container)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto',
        }}
      >
        <Handshake size={28} color="var(--color-secondary)" />
      </div>
      <h2 className="card__title" style={{ marginTop: Spacing.md }}>
        ¡Grupo creado!
      </h2>
      <p className="muted">Compartí este código con quienes quieras sumar al grupo.</p>
      <CopyableCode code={code} />
      <p className="muted" style={{ fontSize: 12, marginTop: Spacing.md }}>
        El código está guardado: la próxima vez que abras la app vas a entrar directo al grupo.
      </p>
    </div>
  );
}

export function CopyableCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Algunos navegadores en HTTP bloquean clipboard. Fallback: seleccionamos el texto.
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'SpendFlow — código de grupo',
      text: `Te invito a SpendFlow. Pegá este código para sumarte: ${code}`,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        /* usuario canceló */
      }
    }
    handleCopy();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: Spacing.sm,
        alignItems: 'center',
        marginTop: Spacing.md,
      }}
    >
      <code
        style={{
          fontFamily: 'ui-monospace, Menlo, monospace',
          fontSize: 28,
          letterSpacing: 6,
          fontWeight: 800,
          padding: `${Spacing.md}px ${Spacing.lg}px`,
          background: 'var(--color-surface-variant)',
          color: 'var(--color-on-background)',
          borderRadius: Radius.lg,
          border: '1.5px dashed var(--color-outline)',
        }}
      >
        {code}
      </code>
      <div style={{ display: 'flex', gap: Spacing.sm }}>
        <button type="button" className="btn btn--outlined" onClick={handleCopy}>
          {copied ? '¡Copiado!' : 'Copiar código'}
        </button>
        <button type="button" className="btn btn--primary" onClick={handleShare}>
          Compartir
        </button>
      </div>
    </div>
  );
}

function Avatar({ letter, color }: { letter: string; color: string }) {
  return (
    <span
      style={{
        width: 44,
        height: 44,
        borderRadius: Radius.pill,
        background: color,
        color: '#FFFFFF',
        fontWeight: 800,
        fontSize: 16,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {letter}
    </span>
  );
}

function pickAvatarColor(idx: number): string {
  const colors = [
    Palette.indigo[500],
    Palette.emerald[500],
    Palette.rose[500],
    Palette.amber[500],
    Palette.indigo[700],
    Palette.emerald[700],
    Palette.rose[700],
    Palette.amber[400],
  ];
  return colors[idx % colors.length];
}
