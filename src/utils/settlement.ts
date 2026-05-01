/**
 * Algoritmo de liquidación entre N personas.
 *
 * Dado un conjunto de gastos donde cada gasto tiene un `payerId` (quién lo pagó)
 * y todos los miembros del grupo, calcula:
 *
 *   1) Cuánto pagó cada uno (totals).
 *   2) Cuánto le toca pagar a cada uno (fairShare = total / N).
 *   3) Balance de cada uno (balance = pagado - fairShare).
 *      - Balance positivo => puso de más, le deben.
 *      - Balance negativo => puso de menos, debe.
 *   4) Lista mínima de transferencias para que todos queden a mano.
 *
 * Estrategia para minimizar transferencias: heurística greedy "largest creditor pays largest debtor".
 *   - Ordenamos balances. Tomamos el más positivo (acreedor mayor) y el más negativo (deudor mayor).
 *   - Hacemos una transferencia del mínimo absoluto entre los dos.
 *   - Restamos del balance, sacamos del set al que quedó en 0, y repetimos.
 *
 * Esto da O(N log N) y, para casos prácticos de pocos miembros, suele coincidir con el óptimo.
 * Para 2 miembros, degenera exactamente al algoritmo original (1 transferencia).
 */

import type { Member, SharedExpense, Settlement, Transfer } from '@/types/shared';

const EPSILON = 0.01; // tolerancia para errores de coma flotante

export function computeSettlement(
  expenses: SharedExpense[],
  members: Member[],
): Settlement {
  const n = members.length;
  const totals: Record<string, number> = {};

  for (const m of members) totals[m.id] = 0;
  for (const e of expenses) {
    if (totals[e.payerId] != null) {
      totals[e.payerId] += e.amount;
    }
  }

  const total = Object.values(totals).reduce((acc, v) => acc + v, 0);
  const fairShare = n > 0 ? total / n : 0;

  const balances: Record<string, number> = {};
  for (const m of members) {
    balances[m.id] = round2(totals[m.id] - fairShare);
  }

  const transfers = computeTransfers(balances);
  const isSettled = total === 0 || transfers.length === 0;

  return {
    totals,
    total,
    fairShare,
    balances,
    transfers,
    isSettled,
  };
}

function computeTransfers(balances: Record<string, number>): Transfer[] {
  const debtors: Array<{ id: string; amount: number }> = [];
  const creditors: Array<{ id: string; amount: number }> = [];

  for (const [id, balance] of Object.entries(balances)) {
    if (balance < -EPSILON) debtors.push({ id, amount: -balance });
    else if (balance > EPSILON) creditors.push({ id, amount: balance });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers: Transfer[] = [];

  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    if (amount > EPSILON) {
      transfers.push({
        fromId: debtor.id,
        toId: creditor.id,
        amount: round2(amount),
      });
    }

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount < EPSILON) i += 1;
    if (creditor.amount < EPSILON) j += 1;
  }

  return transfers;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
