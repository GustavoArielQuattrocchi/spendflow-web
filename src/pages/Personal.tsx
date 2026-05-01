import { ChevronLeft, RotateCcw, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Snackbar, useSnackbar } from '@/components/Snackbar';
import { BudgetOverview } from '@/components/personal/BudgetOverview';
import { BudgetSetup } from '@/components/personal/BudgetSetup';
import { ExpenseList } from '@/components/personal/ExpenseList';
import { PersonalOnboarding } from '@/components/personal/PersonalOnboarding';
import { PersonalResetModal } from '@/components/personal/PersonalResetModal';
import { PersonalSyncModal } from '@/components/personal/PersonalSyncModal';
import { QuickExpenseForm } from '@/components/personal/QuickExpenseForm';
import { Copy } from '@/constants/copy';
import { usePersonal } from '@/context/PersonalContext';
import type { Currency } from '@/types/currency';

export function PersonalScreen() {
  const navigate = useNavigate();
  const personal = usePersonal();
  const [editing, setEditing] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const snack = useSnackbar();

  const handleCreateReto = async (input: {
    amount: number;
    durationDays: number | null;
    name: string;
    currency: Currency;
  }) => {
    await personal.createReto({
      budget: input.amount,
      durationDays: input.durationDays,
      myName: input.name,
      currency: input.currency,
    });
    snack.show('¡Reto activado! Vamos con todo 💪');
  };

  const handleJoinReto = async (code: string, name: string) => {
    await personal.joinReto(code, name);
    snack.show('¡Te uniste al reto! 🎉');
  };

  const handleEditBudget = async (input: {
    amount: number;
    durationDays: number | null;
    name: string;
    currency: Currency;
  }) => {
    await personal.setBudget(input.amount, {
      durationDays: input.durationDays,
      currency: input.currency,
    });
    setEditing(false);
    snack.show('¡Meta actualizada! 🎯');
    void input.name;
  };

  const handleAddExpense = async (amount: number, reason: string, payerId: string) => {
    await personal.addExpense(amount, reason, payerId);
    snack.show(Copy.success.saved);
  };

  const handleRemoveExpense = async (id: string) => {
    await personal.removeExpense(id);
    snack.show(Copy.personal.expenseDeleted);
  };

  const handleResetForEveryone = async () => {
    await personal.resetAll();
    setEditing(false);
    snack.show('Reto vaciado. Podés crear uno nuevo 🌱');
  };

  const handleStartFreshAlone = () => {
    personal.startFreshPersonalRoom();
    setEditing(false);
    snack.show('Tenés un código nuevo: reto en blanco. Invitá de nuevo si querés 🎯');
  };

  const handleSwitchRoom = (code: string) => {
    personal.switchToRoom(code);
    snack.show('Cargando datos del nuevo código...');
  };

  if (!personal.hydrated) {
    return (
      <main className="screen screen--centered">
        <div className="spinner" aria-label="Cargando" />
      </main>
    );
  }

  // Onboarding: ningún reto creado todavía.
  if (!personal.isConfigured) {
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
          <h1 className="app-header__title">Mi Reto Personal</h1>
          <div />
        </header>
        <main className="screen">
          <PersonalOnboarding
            cloudAvailable={personal.cloudAvailable}
            onCreate={handleCreateReto}
            onJoin={handleJoinReto}
          />
        </main>
        <Snackbar message={snack.message} onDismiss={snack.dismiss} />
      </>
    );
  }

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
        <h1 className="app-header__title">Mi Reto Personal</h1>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setSyncModalOpen(true)}
            aria-label="Compartir el reto"
            style={{ position: 'relative' }}
          >
            <Users size={18} />
            {personal.members.length >= 2 ? (
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  background: 'var(--color-secondary)',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '0 5px',
                  minWidth: 14,
                  textAlign: 'center',
                  lineHeight: '14px',
                }}
              >
                {personal.members.length}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setResetModalOpen(true)}
            aria-label={Copy.personal.resetAria}
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <main className="screen">
        {editing ? (
          <BudgetSetup
            variant="edit"
            initialBudget={personal.budget}
            initialDurationDays={personal.durationDays}
            initialCurrency={personal.currency}
            onSubmit={handleEditBudget}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <BudgetOverview
              budget={personal.budget!}
              totalSpent={personal.totalSpent}
              remaining={personal.remaining}
              progress={personal.progress}
              isLowBudget={personal.isLowBudget}
              isOverBudget={personal.isOverBudget}
              daily={personal.daily}
              byMember={personal.byMember}
              currency={personal.currency}
              onEdit={() => setEditing(true)}
            />

            <QuickExpenseForm
              members={personal.members}
              defaultPayerId={personal.myMemberId}
              currency={personal.currency}
              onAdd={handleAddExpense}
            />

            <ExpenseList
              expenses={personal.expenses}
              members={personal.members}
              currency={personal.currency}
              onRemove={handleRemoveExpense}
            />
          </>
        )}
      </main>

      <PersonalResetModal
        open={resetModalOpen}
        memberCount={personal.members.length}
        onClose={() => setResetModalOpen(false)}
        onResetForEveryone={handleResetForEveryone}
        onStartFreshAlone={handleStartFreshAlone}
      />

      <PersonalSyncModal
        open={syncModalOpen}
        currentCode={personal.roomCode}
        syncEnabled={personal.syncEnabled}
        cloudAvailable={personal.cloudAvailable}
        members={personal.members}
        myMemberId={personal.myMemberId}
        onClose={() => setSyncModalOpen(false)}
        onSwitchRoom={handleSwitchRoom}
        onAddMember={personal.addMember}
        onRemoveMember={personal.removeMember}
        onRenameMember={personal.renameMember}
      />

      <Snackbar message={snack.message} onDismiss={snack.dismiss} />
    </>
  );
}
