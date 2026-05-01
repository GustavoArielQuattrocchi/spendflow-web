import { ChevronLeft, RotateCcw, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Snackbar, useSnackbar } from '@/components/Snackbar';
import { GroupCodeModal } from '@/components/shared/GroupCodeModal';
import { GroupOnboarding } from '@/components/shared/GroupOnboarding';
import { SettlementCard } from '@/components/shared/SettlementCard';
import { SharedExpenseForm } from '@/components/shared/SharedExpenseForm';
import { SharedExpenseList } from '@/components/shared/SharedExpenseList';
import { Copy } from '@/constants/copy';
import { useShared } from '@/context/SharedContext';
import { getOrCreateMemberId } from '@/services/device';
import type { Currency } from '@/types/currency';

export function SharedScreen() {
  const navigate = useNavigate();
  const shared = useShared();
  const snack = useSnackbar();
  const [codeModalOpen, setCodeModalOpen] = useState(false);

  const myMemberId = getOrCreateMemberId();

  const handleCreate = async (memberNames: string[], currency: Currency) => {
    const code = await shared.createGroup(memberNames, currency);
    snack.show('¡Grupo creado! Compartí el código 🤝');
    return code;
  };

  const handleJoin = async (code: string, displayName: string) => {
    await shared.joinGroup(code, displayName);
    snack.show('¡Te sumaste! ✅');
  };

  const handleAddExpense: React.ComponentProps<typeof SharedExpenseForm>['onAdd'] = async (
    input,
  ) => {
    await shared.addExpense(input);
    snack.show(Copy.success.saved);
  };

  const handleRemoveExpense = async (id: string) => {
    await shared.removeExpense(id);
    snack.show(Copy.personal.expenseDeleted);
  };

  const confirmReset = () => {
    const ok = window.confirm(
      `${Copy.shared.confirmReset}\n\n${Copy.shared.confirmResetBody}`,
    );
    if (!ok) return;
    void shared.resetAll().then(() => snack.show('Borramos todo. Empezamos limpio ✨'));
  };

  const handleLeave = () => {
    const ok = window.confirm(
      'Vas a salir del grupo. El grupo sigue existiendo para los demás. ¿Seguro?',
    );
    if (!ok) return;
    shared.leaveGroup();
    setCodeModalOpen(false);
    snack.show('Saliste del grupo');
  };

  if (!shared.hydrated) {
    return (
      <main className="screen screen--centered">
        <div className="spinner" aria-label="Cargando" />
      </main>
    );
  }

  const showOnboarding = !shared.roomCode || shared.members.length < 2;

  return (
    <>
      <header className="app-header">
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="app-header__title">Gastos Compartidos</h1>
        <div style={{ display: 'flex', gap: 4 }}>
          {shared.roomCode ? (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setCodeModalOpen(true)}
              aria-label="Compartir código del grupo"
            >
              <Share2 size={18} />
            </button>
          ) : null}
          {shared.isConfigured ? (
            <button
              type="button"
              className="icon-btn"
              onClick={confirmReset}
              aria-label="Borrar todo el historial"
            >
              <RotateCcw size={18} />
            </button>
          ) : null}
        </div>
      </header>

      <main className="screen">
        {showOnboarding ? (
          <GroupOnboarding
            cloudAvailable={shared.cloudAvailable}
            onCreate={handleCreate}
            onJoin={handleJoin}
          />
        ) : (
          <>
            <SettlementCard
              settlement={shared.settlement}
              members={shared.members}
              currency={shared.currency}
            />

            <SharedExpenseForm
              members={shared.members}
              defaultPayerId={myMemberId}
              currency={shared.currency}
              onAdd={handleAddExpense}
            />

            <SharedExpenseList
              expenses={shared.expenses}
              members={shared.members}
              currency={shared.currency}
              onRemove={handleRemoveExpense}
            />
          </>
        )}
      </main>

      {shared.roomCode ? (
        <GroupCodeModal
          open={codeModalOpen}
          code={shared.roomCode}
          currency={shared.currency}
          syncEnabled={shared.syncEnabled}
          cloudAvailable={shared.cloudAvailable}
          memberCount={shared.members.length}
          onClose={() => setCodeModalOpen(false)}
          onLeave={handleLeave}
        />
      ) : null}

      <Snackbar message={snack.message} onDismiss={snack.dismiss} />
    </>
  );
}
