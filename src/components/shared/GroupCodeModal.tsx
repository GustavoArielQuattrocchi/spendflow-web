import { Cloud, CloudOff, LogOut, X } from 'lucide-react';

import { CopyableCode } from '@/components/shared/GroupOnboarding';
import { Spacing } from '@/constants/theme';
import { CURRENCY_META, type Currency } from '@/types/currency';

type Props = {
  open: boolean;
  code: string;
  currency: Currency;
  syncEnabled: boolean;
  cloudAvailable: boolean;
  memberCount: number;
  onClose: () => void;
  onLeave: () => void;
};

export function GroupCodeModal({
  open,
  code,
  currency,
  syncEnabled,
  cloudAvailable,
  memberCount,
  onClose,
  onLeave,
}: Props) {
  if (!open) return null;

  const cur = CURRENCY_META[currency];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Código del grupo">
      <div className="modal" style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <strong style={{ fontSize: 16 }}>Código del grupo</strong>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <p className="muted" style={{ fontSize: 13 }}>
          Compartí este código para sumar más personas. Sumás todos los gastos en el mismo lugar.
        </p>

        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--color-on-background)',
            marginBottom: Spacing.sm,
          }}
        >
          Moneda del grupo: {cur.flag} {cur.code} · {cur.label}
        </p>

        <CopyableCode code={code} />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: Spacing.sm,
            marginTop: Spacing.md,
            padding: Spacing.md,
            borderRadius: 12,
            background: 'var(--color-surface-variant)',
          }}
        >
          {syncEnabled ? (
            <Cloud size={18} color="var(--color-secondary)" />
          ) : (
            <CloudOff size={18} color="var(--color-on-surface-variant)" />
          )}
          <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', flex: 1 }}>
            {syncEnabled
              ? `Sync activo · ${memberCount} ${memberCount === 1 ? 'persona' : 'personas'} en el grupo`
              : cloudAvailable
                ? 'Sync configurado, esperando conexión...'
                : 'Modo solo-local (Firebase no configurado)'}
          </p>
        </div>

        <button
          type="button"
          className="btn btn--outlined"
          onClick={onLeave}
          style={{ marginTop: Spacing.md, color: 'var(--color-error)' }}
        >
          <LogOut size={16} /> Salir del grupo
        </button>
      </div>
    </div>
  );
}
