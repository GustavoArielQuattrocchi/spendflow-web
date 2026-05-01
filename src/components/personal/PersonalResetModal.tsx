import { RefreshCw, Users, X } from 'lucide-react';

import { Copy } from '@/constants/copy';
import { Radius, Spacing } from '@/constants/theme';

type Props = {
  open: boolean;
  memberCount: number;
  onClose: () => void;
  onResetForEveryone: () => void | Promise<void>;
  onStartFreshAlone: () => void;
};

export function PersonalResetModal({
  open,
  memberCount,
  onClose,
  onResetForEveryone,
  onStartFreshAlone,
}: Props) {
  if (!open) return null;

  const multi = memberCount >= 2;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-reto-title"
    >
      <div className="modal" style={{ maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <strong id="reset-reto-title" style={{ fontSize: 16 }}>
            {Copy.personal.resetModalTitle}
          </strong>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={Copy.personal.cancel}>
            <X size={18} />
          </button>
        </div>

        <p className="muted" style={{ fontSize: 13 }}>
          {multi ? Copy.personal.resetModalIntroMulti : Copy.personal.resetModalIntroSolo}
        </p>

        {multi ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
            <button
              type="button"
              className="card"
              onClick={() => {
                void (async () => {
                  await Promise.resolve(onResetForEveryone());
                  onClose();
                })();
              }}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: Spacing.md,
                padding: Spacing.lg,
                textAlign: 'left',
                cursor: 'pointer',
                border: '2px solid var(--color-outline-variant)',
                background: 'var(--color-surface)',
              }}
            >
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: Radius.md,
                  background: 'var(--color-error-container)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Users size={20} color="var(--color-error)" />
              </span>
              <div>
                <p style={{ fontWeight: 800, fontSize: 14, color: 'var(--color-on-background)' }}>
                  {Copy.personal.resetForEveryone}
                </p>
                <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                  {Copy.personal.resetForEveryoneDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              className="card"
              onClick={() => {
                onStartFreshAlone();
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: Spacing.md,
                padding: Spacing.lg,
                textAlign: 'left',
                cursor: 'pointer',
                border: '2px solid var(--color-primary)',
                background: 'var(--color-primary-container)',
              }}
            >
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: Radius.md,
                  background: 'var(--color-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <RefreshCw size={20} color="var(--color-on-primary)" />
              </span>
              <div>
                <p style={{ fontWeight: 800, fontSize: 14, color: 'var(--color-on-background)' }}>
                  {Copy.personal.startNewAlone}
                </p>
                <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                  {Copy.personal.startNewAloneDesc}
                </p>
              </div>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => {
                void (async () => {
                  await Promise.resolve(onResetForEveryone());
                  onClose();
                })();
              }}
            >
              {Copy.personal.reset}
            </button>
            <button type="button" className="btn btn--outlined btn--full" onClick={onClose}>
              {Copy.personal.cancel}
            </button>
          </div>
        )}

        {multi ? (
          <button type="button" className="btn btn--text btn--full" onClick={onClose} style={{ marginTop: Spacing.md }}>
            {Copy.personal.cancel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
