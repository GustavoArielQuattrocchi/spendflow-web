import { Cloud, CloudOff, KeyRound, Pencil, UserPlus, X } from 'lucide-react';
import { useState } from 'react';

import { CopyableCode } from '@/components/shared/GroupOnboarding';
import { Copy } from '@/constants/copy';
import { Radius, Spacing } from '@/constants/theme';
import { normalizeRoomCode } from '@/services/sync';
import type { Member } from '@/types/shared';

type Props = {
  open: boolean;
  currentCode: string;
  syncEnabled: boolean;
  cloudAvailable: boolean;
  members: Member[];
  myMemberId: string;
  onClose: () => void;
  onSwitchRoom: (code: string) => void;
  onAddMember: (name: string) => void | Promise<void>;
  onRemoveMember: (memberId: string) => void | Promise<void>;
  onRenameMember: (memberId: string, name: string) => void | Promise<void>;
};

type Tab = 'invite' | 'members' | 'paste';

export function PersonalSyncModal({
  open,
  currentCode,
  syncEnabled,
  cloudAvailable,
  members,
  myMemberId,
  onClose,
  onSwitchRoom,
  onAddMember,
  onRemoveMember,
  onRenameMember,
}: Props) {
  const [tab, setTab] = useState<Tab>('invite');
  const [pasted, setPasted] = useState('');
  const [touched, setTouched] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  if (!open) return null;

  const normalized = normalizeRoomCode(pasted);
  const valid = normalized.length >= 6;

  const handleApplyPasted = () => {
    setTouched(true);
    if (!valid) return;
    onSwitchRoom(normalized);
    onClose();
  };

  const handleAddMember = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    await onAddMember(trimmed);
    setNewMemberName('');
  };

  const handleSaveRename = async () => {
    if (!editingId) return;
    const trimmed = editingName.trim();
    if (trimmed) await onRenameMember(editingId, trimmed);
    setEditingId(null);
    setEditingName('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Compartir reto y sincronizar"
    >
      <div className="modal" style={{ maxWidth: 440 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <strong style={{ fontSize: 16 }}>Compartir el reto</strong>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <p className="muted" style={{ fontSize: 13 }}>
          Compartí el código con otra persona para que se sume al mismo reto, o usá el código en
          otro dispositivo tuyo para sincronizarlo.
        </p>

        <div
          style={{
            display: 'flex',
            background: 'var(--color-surface-variant)',
            padding: 4,
            borderRadius: 999,
            gap: 4,
          }}
        >
          <TabBtn active={tab === 'invite'} onClick={() => setTab('invite')}>
            Invitar
          </TabBtn>
          <TabBtn active={tab === 'members'} onClick={() => setTab('members')}>
            En el reto ({members.length})
          </TabBtn>
          <TabBtn active={tab === 'paste'} onClick={() => setTab('paste')}>
            Pegar código
          </TabBtn>
        </div>

        {tab === 'invite' ? (
          <>
            <CopyableCode code={currentCode} />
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
                  ? 'Sync activo. Cualquiera con este código entra al mismo reto.'
                  : cloudAvailable
                    ? 'Esperando conexión... Cuando vuelva, sincronizamos.'
                    : 'Firebase no está configurado. Por ahora el reto se guarda solo en este dispositivo.'}
              </p>
            </div>
          </>
        ) : null}

        {tab === 'members' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: Spacing.sm }}>
            {members.length === 0 ? (
              <p className="muted" style={{ fontSize: 13 }}>
                Todavía no hay miembros en este reto.
              </p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {members.map((m, idx) => {
                  const isMe = m.id === myMemberId;
                  const editing = editingId === m.id;
                  return (
                    <li
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: Spacing.sm,
                        padding: `${Spacing.sm}px 0`,
                        borderBottom:
                          idx === members.length - 1
                            ? 'none'
                            : '1px solid var(--color-outline-variant)',
                      }}
                    >
                      <span
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: Radius.pill,
                          background: m.color,
                          color: '#FFFFFF',
                          fontWeight: 800,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          fontSize: 14,
                        }}
                      >
                        {m.name.charAt(0).toUpperCase()}
                      </span>

                      {editing ? (
                        <input
                          autoFocus
                          className="field__input"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onBlur={handleSaveRename}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveRename();
                            } else if (e.key === 'Escape') {
                              setEditingId(null);
                              setEditingName('');
                            }
                          }}
                          style={{ flex: 1, height: 36, fontSize: 14 }}
                          maxLength={20}
                        />
                      ) : (
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              fontWeight: 700,
                              color: 'var(--color-on-background)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {m.name}
                            {isMe ? (
                              <span
                                style={{
                                  marginLeft: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  color: 'var(--color-primary)',
                                }}
                              >
                                · Vos
                              </span>
                            ) : null}
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => {
                          setEditingId(m.id);
                          setEditingName(m.name);
                        }}
                        aria-label={`Renombrar ${m.name}`}
                        style={{ width: 32, height: 32 }}
                      >
                        <Pencil size={14} />
                      </button>
                      {!isMe && members.length > 1 ? (
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onRemoveMember(m.id)}
                          aria-label={`Quitar a ${m.name}`}
                          style={{ width: 32, height: 32 }}
                        >
                          <X size={14} />
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}

            <form
              onSubmit={handleAddMember}
              style={{
                display: 'flex',
                gap: Spacing.sm,
                marginTop: Spacing.sm,
              }}
            >
              <div className="field__input-wrap" style={{ flex: 1 }}>
                <input
                  className="field__input"
                  type="text"
                  placeholder="Nombre de quien se suma"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  maxLength={20}
                />
              </div>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={!newMemberName.trim()}
              >
                <UserPlus size={16} /> {Copy.personal.addMemberCta}
              </button>
            </form>
            <p className="muted" style={{ fontSize: 12 }}>
              Si la otra persona ya tiene la app, mejor mandale el código y que se una desde su
              celu — así sus gastos se cargan automáticamente con su nombre.
            </p>
          </div>
        ) : null}

        {tab === 'paste' ? (
          <>
            <div className="field">
              <label className="field__label" htmlFor="paste-code">
                Código de otro reto
              </label>
              <div
                className={`field__input-wrap${touched && !valid ? ' field__input-wrap--error' : ''}`}
              >
                <input
                  id="paste-code"
                  className="field__input"
                  type="text"
                  placeholder="Ej: A7XK29MP"
                  value={pasted}
                  onChange={(e) => setPasted(e.target.value.toUpperCase())}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={12}
                  style={{
                    letterSpacing: 4,
                    fontFamily: 'ui-monospace, monospace',
                    fontSize: 18,
                  }}
                />
              </div>
              {touched && !valid ? (
                <p className="field__error">El código tiene que tener al menos 6 caracteres.</p>
              ) : null}
            </div>

            <p className="muted" style={{ fontSize: 12 }}>
              Al cambiar de código, vas a ver el reto de ese código en este dispositivo. Tus datos
              actuales no se borran del servidor (siguen en su propio código).
            </p>

            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={handleApplyPasted}
              style={{ marginTop: Spacing.sm }}
            >
              <KeyRound size={16} /> Cambiar a este código
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        flex: 1,
        padding: '8px 12px',
        borderRadius: 999,
        background: active ? 'var(--color-primary)' : 'transparent',
        color: active ? 'var(--color-on-primary)' : 'var(--color-on-surface-variant)',
        fontWeight: 700,
        fontSize: 12,
      }}
    >
      {children}
    </button>
  );
}
