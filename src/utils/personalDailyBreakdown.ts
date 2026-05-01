/**
 * Cálculos derivados para un Reto Personal con duración en días y N miembros.
 *
 * - daysElapsed: cuántos días pasaron desde que arrancó el reto.
 * - daysRemaining: cuántos quedan (incluyendo el actual).
 * - averagePerDay: budget / totalDays — el ideal "lineal".
 * - perDayRemaining: remaining / daysRemaining — lo que podés gastar por día con lo que QUEDA.
 *   Si gastaste mucho un día, los siguientes días te queda menos. Es el indicador más útil.
 * - todaySpent: suma de expenses cargados hoy (mismo año/mes/día).
 * - todayBudget: alias de perDayRemaining (lo que tenés disponible HOY).
 */

import type { DailyBreakdown, MemberBreakdown, PersonalExpense, PersonalState } from '@/types/personal';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function computeDailyBreakdown(
  state: PersonalState,
  totalSpent: number,
  remaining: number,
  now: number = Date.now(),
): DailyBreakdown {
  const { budget, durationDays, startedAt } = state;

  const empty: DailyBreakdown = {
    totalDays: null,
    daysElapsed: null,
    daysRemaining: null,
    averagePerDay: null,
    perDayRemaining: null,
    todaySpent: sumToday(state.expenses, now),
    todayBudget: null,
    isOnTrackToday: true,
  };

  if (!budget || !durationDays || !startedAt || durationDays <= 0) {
    return empty;
  }

  const daysElapsed = Math.max(0, Math.floor((now - startedAt) / MS_PER_DAY));
  const daysRemaining = Math.max(0, durationDays - daysElapsed);

  const averagePerDay = budget / durationDays;
  const safeRemainingDays = Math.max(1, daysRemaining);
  const perDayRemaining = Math.max(0, remaining) / safeRemainingDays;

  const todaySpent = sumToday(state.expenses, now);
  const todayBudget = perDayRemaining;
  const isOnTrackToday = todaySpent <= todayBudget;

  return {
    totalDays: durationDays,
    daysElapsed,
    daysRemaining,
    averagePerDay,
    perDayRemaining,
    todaySpent,
    todayBudget,
    isOnTrackToday,
  };

  // Notas:
  // - Cuando daysRemaining == 0 (reto terminado), usamos safeRemainingDays = 1
  //   para evitar división por 0; el usuario verá "0 días restantes" en la UI
  //   y debería arrancar un reto nuevo.
  // - totalSpent no lo usamos directamente, pero queda como parámetro por
  //   compatibilidad y por si en el futuro queremos mostrar otras métricas
  //   derivadas (ej: "vas X% más rápido que el ideal").
  void totalSpent;
}

function sumToday(expenses: PersonalExpense[], now: number): number {
  const start = startOfDay(now);
  const end = start + MS_PER_DAY;
  return expenses
    .filter((e) => e.createdAt >= start && e.createdAt < end)
    .reduce((acc, e) => acc + e.amount, 0);
}

function startOfDay(timestamp: number): number {
  const d = new Date(timestamp);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function computeMemberBreakdown(state: PersonalState): MemberBreakdown[] {
  const byPayer = new Map<string, { spent: number; count: number }>();
  for (const m of state.members) byPayer.set(m.id, { spent: 0, count: 0 });
  for (const e of state.expenses) {
    const slot = byPayer.get(e.payerId);
    if (slot) {
      slot.spent += e.amount;
      slot.count += 1;
    }
  }
  return state.members.map((m) => {
    const slot = byPayer.get(m.id) ?? { spent: 0, count: 0 };
    return { member: m, spent: slot.spent, count: slot.count };
  });
}
