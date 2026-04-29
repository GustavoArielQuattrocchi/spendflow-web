import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

export type Payer = 'a' | 'b';

export type SharedExpense = {
  id: string;
  amount: number;
  reason: string;
  payer: Payer;
  createdAt: number;
};

type SharedState = {
  userA: string | null;
  userB: string | null;
  expenses: SharedExpense[];
};

export type Settlement = {
  /** Suma de lo que pagó cada uno. */
  totalA: number;
  totalB: number;
  total: number;
  /** Lo que le corresponde a cada uno (mitad del total). */
  fairShare: number;
  /**
   * Diferencia respecto al share justo.
   * Positivo => puso de más (le deben). Negativo => puso de menos (debe).
   */
  balanceA: number;
  balanceB: number;
  /** Quién le debe a quién. null si está saldado o no hay gastos. */
  debtor: Payer | null;
  creditor: Payer | null;
  /** Monto exacto que se debe transferir para saldar. */
  amount: number;
  isSettled: boolean;
};

type SharedContextValue = SharedState & {
  hydrated: boolean;
  isConfigured: boolean;
  settlement: Settlement;
  setUsers: (userA: string, userB: string) => Promise<void>;
  addExpense: (input: { amount: number; reason: string; payer: Payer }) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
};

const STORAGE_KEY = '@spendflow:shared:v1';
const SharedContext = createContext<SharedContextValue | null>(null);

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function loadState(): Promise<SharedState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { userA: null, userB: null, expenses: [] };
    const parsed = JSON.parse(raw) as Partial<SharedState>;
    return {
      userA: typeof parsed.userA === 'string' ? parsed.userA : null,
      userB: typeof parsed.userB === 'string' ? parsed.userB : null,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return { userA: null, userB: null, expenses: [] };
  }
}

async function persistState(state: SharedState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/**
 * Algoritmo del split:
 *   fairShare = total / 2
 *   balanceUser = pagadoPorUser - fairShare
 *
 * Si balanceA > 0 => A puso de más, B le debe |balanceB| a A.
 * Si balanceB > 0 => B puso de más, A le debe |balanceA| a B.
 *
 * El monto a transferir para saldar es exactamente |balance del deudor|,
 * que es igual a la diferencia "(Total / 2) - PagadoPorUsuario" del enunciado.
 */
function computeSettlement(expenses: SharedExpense[]): Settlement {
  const totalA = expenses.filter((e) => e.payer === 'a').reduce((acc, e) => acc + e.amount, 0);
  const totalB = expenses.filter((e) => e.payer === 'b').reduce((acc, e) => acc + e.amount, 0);
  const total = totalA + totalB;
  const fairShare = total / 2;
  const balanceA = totalA - fairShare;
  const balanceB = totalB - fairShare;

  const isSettled = total === 0 || Math.abs(balanceA) < 0.01;

  let debtor: Payer | null = null;
  let creditor: Payer | null = null;
  let amount = 0;

  if (!isSettled) {
    if (balanceA > 0) {
      creditor = 'a';
      debtor = 'b';
      amount = Math.abs(balanceB);
    } else {
      creditor = 'b';
      debtor = 'a';
      amount = Math.abs(balanceA);
    }
  }

  return {
    totalA,
    totalB,
    total,
    fairShare,
    balanceA,
    balanceB,
    debtor,
    creditor,
    amount: Math.round(amount * 100) / 100,
    isSettled,
  };
}

export function SharedProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SharedState>({ userA: null, userB: null, expenses: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadState().then((loaded) => {
      if (!cancelled) {
        setState(loaded);
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateState = useCallback(async (next: SharedState) => {
    setState(next);
    await persistState(next);
  }, []);

  const setUsers = useCallback(
    async (userA: string, userB: string) => {
      await updateState({ ...state, userA: userA.trim(), userB: userB.trim() });
    },
    [state, updateState],
  );

  const addExpense = useCallback(
    async ({ amount, reason, payer }: { amount: number; reason: string; payer: Payer }) => {
      const expense: SharedExpense = {
        id: genId(),
        amount,
        reason: reason.trim(),
        payer,
        createdAt: Date.now(),
      };
      await updateState({ ...state, expenses: [expense, ...state.expenses] });
    },
    [state, updateState],
  );

  const removeExpense = useCallback(
    async (id: string) => {
      await updateState({
        ...state,
        expenses: state.expenses.filter((e) => e.id !== id),
      });
    },
    [state, updateState],
  );

  const resetAll = useCallback(async () => {
    await updateState({ userA: null, userB: null, expenses: [] });
  }, [updateState]);

  const settlement = useMemo(() => computeSettlement(state.expenses), [state.expenses]);

  const isConfigured = Boolean(state.userA && state.userB);

  const value: SharedContextValue = {
    ...state,
    hydrated,
    isConfigured,
    settlement,
    setUsers,
    addExpense,
    removeExpense,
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
