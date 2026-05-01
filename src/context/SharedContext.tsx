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
  getActiveSharedRoomCode,
  getOrCreateMemberId,
  setActiveSharedRoomCode,
} from '@/services/device';
import { isFirebaseConfigured } from '@/services/firebase';
import { createSyncEngine, generateRoomCode, type SyncEngine } from '@/services/sync';
import { DEFAULT_CURRENCY, isCurrency, type Currency } from '@/types/currency';
import type { Member, SharedExpense, Settlement } from '@/types/shared';
import { Palette } from '@/constants/theme';
import { computeSettlement } from '@/utils/settlement';

export type { Member, SharedExpense, Settlement } from '@/types/shared';

type SharedState = {
  members: Member[];
  expenses: SharedExpense[];
  currency: Currency;
};

type SharedContextValue = SharedState & {
  hydrated: boolean;
  isConfigured: boolean;
  settlement: Settlement;
  /** roomCode del grupo activo. null si todavía no se creó/uniste a uno. */
  roomCode: string | null;
  /** True si el sync con Firebase está activo (configurado + roomCode presente). */
  syncEnabled: boolean;
  /** True si Firebase no fue configurado en el .env (para mostrar warning). */
  cloudAvailable: boolean;
  createGroup: (memberNames: string[], currency?: Currency) => Promise<string>;
  joinGroup: (code: string, displayName: string) => Promise<void>;
  leaveGroup: () => void;
  addMember: (name: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  renameMember: (memberId: string, name: string) => Promise<void>;
  addExpense: (input: { amount: number; reason: string; payerId: string }) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  setCurrency: (currency: Currency) => Promise<void>;
  resetAll: () => Promise<void>;
};

const SharedContext = createContext<SharedContextValue | null>(null);
const COLLECTION = 'sharedRooms';

/** Paleta de colores rotativa para asignar a miembros nuevos. */
const MEMBER_COLORS = [
  Palette.indigo[500],
  Palette.emerald[500],
  Palette.rose[500],
  Palette.amber[500],
  Palette.indigo[700],
  Palette.emerald[700],
  Palette.rose[700],
  Palette.amber[400],
];

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function pickColor(takenCount: number): string {
  return MEMBER_COLORS[takenCount % MEMBER_COLORS.length];
}

function parseState(raw: unknown): SharedState {
  if (!raw || typeof raw !== 'object') {
    return { members: [], expenses: [], currency: DEFAULT_CURRENCY };
  }
  const obj = raw as Record<string, unknown>;
  const rawMembers = Array.isArray(obj.members) ? (obj.members as unknown[]) : [];
  const rawExpenses = Array.isArray(obj.expenses) ? (obj.expenses as unknown[]) : [];
  const currency: Currency = isCurrency(obj.currency) ? obj.currency : DEFAULT_CURRENCY;

  const members: Member[] = rawMembers
    .map((m): Member | null => {
      if (!m || typeof m !== 'object') return null;
      const o = m as Record<string, unknown>;
      if (typeof o.id !== 'string' || typeof o.name !== 'string') return null;
      return {
        id: o.id,
        name: o.name,
        color: typeof o.color === 'string' ? o.color : Palette.indigo[500],
        joinedAt: typeof o.joinedAt === 'number' ? o.joinedAt : Date.now(),
      };
    })
    .filter((m): m is Member => m !== null);

  const expenses: SharedExpense[] = rawExpenses
    .map((e): SharedExpense | null => {
      if (!e || typeof e !== 'object') return null;
      const o = e as Record<string, unknown>;
      if (
        typeof o.id !== 'string' ||
        typeof o.amount !== 'number' ||
        typeof o.reason !== 'string' ||
        typeof o.payerId !== 'string' ||
        typeof o.createdAt !== 'number'
      ) {
        return null;
      }
      return {
        id: o.id,
        amount: o.amount,
        reason: o.reason,
        payerId: o.payerId,
        createdAt: o.createdAt,
      };
    })
    .filter((e): e is SharedExpense => e !== null);

  return { members, expenses, currency };
}

export function SharedProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SharedState>({
    members: [],
    expenses: [],
    currency: DEFAULT_CURRENCY,
  });
  const [hydrated, setHydrated] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(() => getActiveSharedRoomCode());

  const engineRef = useRef<SyncEngine<SharedState> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const cloudAvailable = isFirebaseConfigured();
  const syncEnabled = cloudAvailable && roomCode !== null;

  // Conectamos / reconectamos el engine cuando cambia el roomCode.
  useEffect(() => {
    engineRef.current?.destroy();
    setHydrated(false);

    const localKey = roomCode
      ? `@spendflow:shared:${roomCode}`
      : '@spendflow:shared:v2:none';

    engineRef.current = createSyncEngine<SharedState>({
      collection: COLLECTION,
      roomCode,
      localKey,
      defaultValue: { members: [], expenses: [], currency: DEFAULT_CURRENCY },
      parse: parseState,
      onChange: (next) => {
        setState(next);
        setHydrated(true);
      },
    });

    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [roomCode]);

  const persist = useCallback(async (next: SharedState) => {
    setState(next);
    await engineRef.current?.save(next);
  }, []);

  const createGroup = useCallback(
    async (memberNames: string[], currency: Currency = DEFAULT_CURRENCY) => {
      const myId = getOrCreateMemberId();
      const now = Date.now();

      const members: Member[] = memberNames
        .map((name) => name.trim())
        .filter((name) => name.length > 0)
        .map((name, idx) => ({
          // El primer miembro de la lista soy yo (lo creo desde mi dispositivo).
          id: idx === 0 ? myId : genId(),
          name,
          color: pickColor(idx),
          joinedAt: now,
        }));

      // Generamos el código y arrancamos el sync engine en el roomCode nuevo.
      const code = generateRoomCode(8);
      setActiveSharedRoomCode(code);
      setRoomCode(code);

      // Esperamos un tick para que el engine se monte sobre el nuevo room.
      // Como persist() usa engineRef.current actualizado, hacemos una microtask.
      await Promise.resolve();
      await persist({ members, expenses: [], currency });

      return code;
    },
    [persist],
  );

  const joinGroup = useCallback(
    async (code: string, displayName: string) => {
      const trimmed = displayName.trim();
      if (!trimmed) throw new Error('Necesitamos tu nombre para sumarte al grupo');

      setActiveSharedRoomCode(code);
      setRoomCode(code);

      // Esperamos a que el listener traiga el estado del grupo (best-effort: 800ms).
      // Si no responde, igual nos sumamos como nuevo miembro.
      await new Promise((res) => window.setTimeout(res, 800));

      const myId = getOrCreateMemberId();
      const current = stateRef.current;
      const exists = current.members.some((m) => m.id === myId);

      if (exists) return;

      const next: SharedState = {
        ...current,
        members: [
          ...current.members,
          {
            id: myId,
            name: trimmed,
            color: pickColor(current.members.length),
            joinedAt: Date.now(),
          },
        ],
      };
      await persist(next);
    },
    [persist],
  );

  const leaveGroup = useCallback(() => {
    setActiveSharedRoomCode(null);
    setRoomCode(null);
    setState({ members: [], expenses: [], currency: DEFAULT_CURRENCY });
  }, []);

  const setCurrency = useCallback(
    async (currency: Currency) => {
      await persist({ ...state, currency });
    },
    [state, persist],
  );

  const addMember = useCallback(
    async (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const next: SharedState = {
        ...state,
        members: [
          ...state.members,
          {
            id: genId(),
            name: trimmed,
            color: pickColor(state.members.length),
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
      const next: SharedState = {
        ...state,
        members: state.members.filter((m) => m.id !== memberId),
        // Sacamos también los gastos de ese miembro para no dejar un payerId huérfano.
        expenses: state.expenses.filter((e) => e.payerId !== memberId),
      };
      await persist(next);
    },
    [state, persist],
  );

  const renameMember = useCallback(
    async (memberId: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const next: SharedState = {
        ...state,
        members: state.members.map((m) => (m.id === memberId ? { ...m, name: trimmed } : m)),
      };
      await persist(next);
    },
    [state, persist],
  );

  const addExpense = useCallback(
    async ({
      amount,
      reason,
      payerId,
    }: {
      amount: number;
      reason: string;
      payerId: string;
    }) => {
      const expense: SharedExpense = {
        id: genId(),
        amount,
        reason: reason.trim(),
        payerId,
        createdAt: Date.now(),
      };
      const next: SharedState = { ...state, expenses: [expense, ...state.expenses] };
      await persist(next);
    },
    [state, persist],
  );

  const removeExpense = useCallback(
    async (id: string) => {
      const next: SharedState = {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== id),
      };
      await persist(next);
    },
    [state, persist],
  );

  const resetAll = useCallback(async () => {
    await persist({ members: [], expenses: [], currency: DEFAULT_CURRENCY });
    setActiveSharedRoomCode(null);
    setRoomCode(null);
  }, [persist]);

  const settlement = useMemo(
    () => computeSettlement(state.expenses, state.members),
    [state.expenses, state.members],
  );

  const isConfigured = state.members.length >= 2;

  const value: SharedContextValue = {
    ...state,
    hydrated,
    isConfigured,
    settlement,
    roomCode,
    syncEnabled,
    cloudAvailable,
    createGroup,
    joinGroup,
    leaveGroup,
    addMember,
    removeMember,
    renameMember,
    addExpense,
    removeExpense,
    setCurrency,
    resetAll,
  };

  return <SharedContext.Provider value={value}>{children}</SharedContext.Provider>;
}

export function useShared(): SharedContextValue {
  const ctx = useContext(SharedContext);
  if (!ctx) {
    throw new Error('useShared debe usarse dentro de <SharedProvider>');
  }
  return ctx;
}
