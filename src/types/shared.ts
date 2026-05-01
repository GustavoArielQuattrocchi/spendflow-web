/**
 * Tipos del módulo "Gastos Compartidos" — modelo N-personas.
 */

export type Member = {
  /** id estable del miembro dentro del grupo (uuid corto). */
  id: string;
  /** nombre visible. */
  name: string;
  /** color asignado al miembro (de la paleta) — usado para avatares y chips. */
  color: string;
  /** marca temporal de cuándo se sumó al grupo. */
  joinedAt: number;
};

export type SharedExpense = {
  id: string;
  amount: number;
  reason: string;
  payerId: string;
  createdAt: number;
};

export type Transfer = {
  /** quién paga */
  fromId: string;
  /** a quién le paga */
  toId: string;
  /** cuánto */
  amount: number;
};

export type Settlement = {
  /** Suma de lo que pagó cada uno, indexado por memberId. */
  totals: Record<string, number>;
  /** Suma total del grupo. */
  total: number;
  /** Lo que le toca pagar a cada uno. */
  fairShare: number;
  /** Balance (pagado - fairShare) por memberId. */
  balances: Record<string, number>;
  /** Lista mínima de transferencias para saldar. */
  transfers: Transfer[];
  /** True si no hay deudas (o no hay gastos). */
  isSettled: boolean;
};
