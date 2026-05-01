/**
 * Tipos del módulo "Reto Personal" — modelo multi-persona con duración en días.
 */

import type { Currency } from '@/types/currency';
import type { Member } from '@/types/shared';

export type PersonalExpense = {
  id: string;
  amount: number;
  reason: string;
  /** memberId de quien cargó/pagó este gasto. */
  payerId: string;
  createdAt: number;
};

export type PersonalState = {
  /** monto objetivo del reto. null si todavía no se definió. */
  budget: number | null;
  /** duración total del reto en días. null si no se definió (reto sin tiempo). */
  durationDays: number | null;
  /** timestamp del momento en que arrancó el reto. */
  startedAt: number | null;
  /** moneda del reto. Default ARS (back-compat con retos viejos). */
  currency: Currency;
  members: Member[];
  expenses: PersonalExpense[];
};

export type DailyBreakdown = {
  /** días totales del reto. null si no hay duración. */
  totalDays: number | null;
  /** días transcurridos desde startedAt (mínimo 0). */
  daysElapsed: number | null;
  /** días que faltan (mínimo 1 cuando hay durationDays). */
  daysRemaining: number | null;
  /** presupuesto ideal por día (budget / totalDays). */
  averagePerDay: number | null;
  /** lo que podés gastar por día con lo que queda (remaining / daysRemaining). */
  perDayRemaining: number | null;
  /** ya gastado hoy (suma de expenses con createdAt entre 00:00 y 23:59 de hoy). */
  todaySpent: number;
  /** lo que podés gastar HOY hasta llegar a perDayRemaining. */
  todayBudget: number | null;
  /** todaySpent <= todayBudget. */
  isOnTrackToday: boolean;
};

export type MemberBreakdown = {
  member: Member;
  spent: number;
  /** cantidad de gastos cargados por este miembro. */
  count: number;
};
