import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import {
  getOrCreateMemberId,
  getOrCreatePersonalRoomCode,
  setPersonalRoomCode,
} from '@/services/device';
import { isFirebaseConfigured } from '@/services/firebase';
import { createSyncEngine, generateRoomCode, type SyncEngine } from '@/services/sync';
import { DEFAULT_CURRENCY, isCurrency, type Currency } from '@/types/currency';
import type {
  DailyBreakdown,
  MemberBreakdown,
  PersonalExpense,
  PersonalState,
} from '@/types/personal';
import type { Member } from '@/types/shared';
import {
  computeDailyBreakdown,
  computeMemberBreakdown,
} from '@/utils/personalDailyBreakdown';
import { pickMemberColor } from '@/utils/members';

export type { PersonalExpense as Expense } from '@/types/personal';

type CreateRetoInput = {
  budget: number;
  durationDays: number | null;
  myName: string;
  currency: Currency;
};

type PersonalContextValue = PersonalState & {
  hydrated: boolean;
  totalSpent: number;
  remaining: number;
  progress: number;
  isLowBudget: boolean;
  isOverBudget: boolean;
  daily: DailyBreakdown;
  byMember: MemberBreakdown[];
  /** memberId del usuario actual (estable por dispositivo). */
  myMemberId: string;
  /** roomCode del reto actual. */
  roomCode: string;
  /** True si Firebase está configurado y el reto se sincroniza. */
  syncEnabled: boolean;
  /** True si Firebase está configurado en el .env. */
  cloudAvailable: boolean;
  /** True si ya existe un reto creado (budget definido + al menos 1 miembro). */
  isConfigured: boolean;
  createReto: (input: CreateRetoInput) => Promise<void>;
  joinReto: (code: string, displayName: string) => Promise<void>;
  setBudget: (
    amount: number,
    options?: { durationDays?: number | null; currency?: Currency },
  ) => Promise<void>;
  setCurrency: (currency: Currency) => Promise<void>;
  addExpense: (amount: number, reason: string, payerId?: string) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
  /** Nuevo código personal: no modifica el doc anterior; el resto sigue con su reto. */
  startFreshPersonalRoom: () => void;
  switchToRoom: (code: string) => void;
  addMember: (name: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  renameMember: (memberId: string, name: string) => Promise<void>;
};

const COLLECTION = 'personalRooms';
const LOW_BUDGET_THRESHOLD = 0.2;
const PersonalContext = createContext<PersonalContextValue | null>(null);

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Parser tolerante: acepta el formato viejo (sin members ni payerId) y lo migra
 * silenciosamente al modelo nuevo. El primer miembro siempre es el usuario actual
 * con su memberId estable para que sus pagos se le sigan asignando.
 */
function parseState(raw: unknown, myMemberId: string): PersonalState {
  const empty: PersonalState = {
    budget: null,
    durationDays: null,
    startedAt: null,
    currency: DEFAULT_CURRENCY,
    members: [],
    expenses: [],
  };

  if (!raw || typeof raw !== 'object') return empty;
  const obj = raw as Record<string, unknown>;

  const budget = typeof obj.budget === 'number' ? obj.budget : null;
  const durationDays = typeof obj.durationDays === 'number' ? obj.durationDays : null;
  const startedAt = typeof obj.startedAt === 'number' ? obj.startedAt : null;
  const currency: Currency = isCurrency(obj.currency) ? obj.currency : DEFAULT_CURRENCY;

  const rawMembers = Array.isArray(obj.members) ? (obj.members as unknown[]) : [];
  const members: Member[] = rawMembers
    .map((m): Member | null => {
      if (!m || typeof m !== 'object') return null;
      const o = m as Record<string, unknown>;
      if (typeof o.id !== 'string' || typeof o.name !== 'string') return null;
      return {
        id: o.id,
        name: o.name,
        color: typeof o.color === 'string' ? o.color : pickMemberColor(0),
        joinedAt: typeof o.joinedAt === 'number' ? o.joinedAt : Date.now(),
      };
    })
    .filter((m): m is Member => m !== null);

  const rawExpenses = Array.isArray(obj.expenses) ? (obj.expenses as unknown[]) : [];
  const expenses: PersonalExpense[] = rawExpenses
    .map((e): PersonalExpense | null => {
      if (!e || typeof e !== 'object') return null;
      const o = e as Record<string, unknown>;
      if (
        typeof o.id !== 'string' ||
        typeof o.amount !== 'number' ||
        typeof o.reason !== 'string' ||
        typeof o.createdAt !== 'number'
      ) {
        return null;
      }
      return {
        id: o.id,
        amount: o.amount,
        reason: o.reason,
        // Migración: si no hay payerId, asumimos que el dueño del dispositivo lo cargó.
        payerId: typeof o.payerId === 'string' ? o.payerId : myMemberId,
        createdAt: o.createdAt,
      };
    })
    .filter((e): e is PersonalExpense => e !== null);

  // Migración: si hay budget pero no hay members, agregamos al usuario actual como "Yo".
  if (budget != null && members.length === 0) {
    members.push({
      id: myMemberId,
      name: 'Yo',
      color: pickMemberColor(0),
      joinedAt: startedAt ?? Date.now(),
    });
  }

  return {
    budget,
    durationDays,
    startedAt: startedAt ?? (budget != null ? Date.now() : null),
    currency,
    members,
    expenses,
  };
}

export function PersonalProvider({ children }: PropsWithChildren) {
  const myMemberId = useMemo(() => getOrCreateMemberId(), []);

  const [state, setState] = useState<PersonalState>({
    budget: null,
    durationDays: null,
    startedAt: null,
    currency: DEFAULT_CURRENCY,
    members: [],
    expenses: [],
  });
  const [hydrated, setHydrated] = useState(false);
  const [roomCode, setRoomCode] = useState<string>(() => getOrCreatePersonalRoomCode());

  const engineRef = useRef<SyncEngine<PersonalState> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const cloudAvailable = isFirebaseConfigured();
  const syncEnabled = cloudAvailable && roomCode.length > 0;

  useEffect(() => {
    engineRef.current?.destroy();
    setHydrated(false);

    engineRef.current = createSyncEngine<PersonalState>({
      collection: COLLECTION,
      roomCode,
      localKey: `@spendflow:personal:${roomCode}`,
      defaultValue: {
        budget: null,
        durationDays: null,
        startedAt: null,
        currency: DEFAULT_CURRENCY,
        members: [],
        expenses: [],
      },
      parse: (raw) => parseState(raw, myMemberId),
      onChange: (next) => {
        setState(next);
        setHydrated(true);
      },
    });

    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [roomCode, myMemberId]);

  const persist = useCallback(async (next: PersonalState) => {
    setState(next);
    await engineRef.current?.save(next);
  }, []);

  const createReto = useCallback(
    async ({ budget, durationDays, myName, currency }: CreateRetoInput) => {
      const me: Member = {
        id: myMemberId,
        name: myName.trim() || 'Yo',
        color: pickMemberColor(0),
        joinedAt: Date.now(),
      };
      await persist({
        budget,
        durationDays: durationDays && durationDays > 0 ? Math.floor(durationDays) : null,
        startedAt: Date.now(),
        currency,
        members: [me],
        expenses: [],
      });
    },
    [myMemberId, persist],
  );

  const joinReto = useCallback(
    async (code: string, displayName: string) => {
      const trimmed = displayName.trim();
      if (!trimmed) throw new Error('Necesitamos tu nombre para sumarte al reto');

      const previousRoom = roomCode;
      setPersonalRoomCode(code);
      setRoomCode(code);

      try {
        // Esperamos un toque para que el listener traiga el estado del reto remoto.
        await new Promise((res) => window.setTimeout(res, 800));

        const current = stateRef.current;
        const exists = current.members.some((m) => m.id === myMemberId);
        if (exists) return;

        // Si el reto remoto no tiene budget definido, no nos sumamos a un reto inválido.
        if (!current.budget) {
          throw new Error(
            'No encontramos un reto activo con ese código. Verificá el código o pedile a la otra persona que lo cree primero.',
          );
        }

        const next: PersonalState = {
          ...current,
          members: [
            ...current.members,
            {
              id: myMemberId,
              name: trimmed,
              color: pickMemberColor(current.members.length),
              joinedAt: Date.now(),
            },
          ],
        };
        await persist(next);
      } catch (err) {
        // Si algo falló, volvemos al roomCode anterior para no dejar al usuario en un limbo.
        setPersonalRoomCode(previousRoom);
        setRoomCode(previousRoom);
        throw err;
      }
    },
    [myMemberId, persist, roomCode],
  );

  const setBudget = useCallback(
    async (
      amount: number,
      options?: { durationDays?: number | null; currency?: Currency },
    ) => {
      const { durationDays, currency } = options ?? {};
      const next: PersonalState = {
        ...state,
        budget: amount,
        durationDays:
          durationDays !== undefined
            ? durationDays && durationDays > 0
              ? Math.floor(durationDays)
              : null
            : state.durationDays,
        currency: currency ?? state.currency,
        // Si todavía no había startedAt, lo seteamos ahora.
        startedAt: state.startedAt ?? Date.now(),
        // Si todavía no había members, agregamos al usuario actual.
        members:
          state.members.length === 0
            ? [
                {
                  id: myMemberId,
                  name: 'Yo',
                  color: pickMemberColor(0),
                  joinedAt: Date.now(),
                },
              ]
            : state.members,
      };
      await persist(next);
    },
    [state, myMemberId, persist],
  );

  const setCurrency = useCallback(
    async (currency: Currency) => {
      await persist({ ...state, currency });
    },
    [state, persist],
  );

  const addExpense = useCallback(
    async (amount: number, reason: string, payerId?: string) => {
      const validPayerId =
        payerId && state.members.some((m) => m.id === payerId) ? payerId : myMemberId;
      const expense: PersonalExpense = {
        id: genId(),
        amount,
        reason: reason.trim(),
        payerId: validPayerId,
        createdAt: Date.now(),
      };
      await persist({ ...state, expenses: [expense, ...state.expenses] });
    },
    [state, myMemberId, persist],
  );

  const removeExpense = useCallback(
    async (id: string) => {
      await persist({
        ...state,
        expenses: state.expenses.filter((e) => e.id !== id),
      });
    },
    [state, persist],
  );

  const resetAll = useCallback(async () => {
    await persist({
      budget: null,
      durationDays: null,
      startedAt: null,
      currency: DEFAULT_CURRENCY,
      members: [],
      expenses: [],
    });
  }, [persist]);

  const startFreshPersonalRoom = useCallback(() => {
    const next = generateRoomCode(8);
    setPersonalRoomCode(next);
    setRoomCode(next);
  }, []);

  const switchToRoom = useCallback((code: string) => {
    if (!code) return;
    setPersonalRoomCode(code);
    setRoomCode(code);
  }, []);

  const addMember = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const next: PersonalState = {
        ...state,
        members: [
          ...state.members,
          {
            id: genId(),
            name: trimmed,
            color: pickMemberColor(state.members.length),
            joinedAt: Date.now(),
          },
        ],
      };
      await persist(next);
    },
    [state, persist],
  );

  const removeMember = useCallback(
    async (memberId: string) => {
      // No te podés quitar a vos mismo si sos el único.
      if (state.members.length === 1) return;
      const next: PersonalState = {
        ...state,
        members: state.members.filter((m) => m.id !== memberId),
        // Re-asignamos los expenses huérfanos al usuario actual.
        expenses: state.expenses.map((e) =>
          e.payerId === memberId ? { ...e, payerId: myMemberId } : e,
        ),
      };
      await persist(next);
    },
    [state, myMemberId, persist],
  );

  const renameMember = useCallback(
    async (memberId: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const next: PersonalState = {
        ...state,
        members: state.members.map((m) =>
          m.id === memberId ? { ...m, name: trimmed } : m,
        ),
      };
      await persist(next);
    },
    [state, persist],
  );

  const totalSpent = useMemo(
    () => state.expenses.reduce((acc, e) => acc + e.amount, 0),
    [state.expenses],
  );

  const remaining = (state.budget ?? 0) - totalSpent;

  const progress = useMemo(() => {
    if (!state.budget || state.budget <= 0) return 0;
    return Math.min(totalSpent / state.budget, 1);
  }, [state.budget, totalSpent]);

  const isOverBudget = state.budget != null && totalSpent > state.budget;
  const isLowBudget =
    state.budget != null && !isOverBudget && remaining / state.budget < LOW_BUDGET_THRESHOLD;

  const daily = useMemo(
    () => computeDailyBreakdown(state, totalSpent, remaining),
    [state, totalSpent, remaining],
  );

  const byMember = useMemo(() => computeMemberBreakdown(state), [state]);

  const isConfigured = state.budget != null && state.members.length > 0;

  const value: PersonalContextValue = {
    ...state,
    hydrated,
    totalSpent,
    remaining,
    progress,
    isLowBudget,
    isOverBudget,
    daily,
    byMember,
    myMemberId,
    roomCode,
    syncEnabled,
    cloudAvailable,
    isConfigured,
    createReto,
    joinReto,
    setBudget,
    setCurrency,
    addExpense,
    removeExpense,
    resetAll,
    startFreshPersonalRoom,
    switchToRoom,
    addMember,
    removeMember,
    renameMember,
  };

  return <PersonalContext.Provider value={value}>{children}</PersonalContext.Provider>;
}

export function usePersonal(): PersonalContextValue {
  const ctx = useContext(PersonalContext);
  if (!ctx) {
    throw new Error('usePersonal debe usarse dentro de <PersonalProvider>');
  }
  return ctx;
}
