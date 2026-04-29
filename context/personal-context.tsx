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

export type Expense = {
  id: string;
  amount: number;
  reason: string;
  createdAt: number;
};

type PersonalState = {
  budget: number | null;
  expenses: Expense[];
};

type PersonalContextValue = PersonalState & {
  hydrated: boolean;
  totalSpent: number;
  remaining: number;
  progress: number; // 0..1 — cuánto se gastó del budget
  isLowBudget: boolean; // queda menos del 20%
  isOverBudget: boolean;
  setBudget: (amount: number) => Promise<void>;
  addExpense: (amount: number, reason: string) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  resetAll: () => Promise<void>;
};

const STORAGE_KEY = '@spendflow:personal:v1';
const LOW_BUDGET_THRESHOLD = 0.2;

const PersonalContext = createContext<PersonalContextValue | null>(null);

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function loadState(): Promise<PersonalState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { budget: null, expenses: [] };
    const parsed = JSON.parse(raw) as Partial<PersonalState>;
    return {
      budget: typeof parsed.budget === 'number' ? parsed.budget : null,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return { budget: null, expenses: [] };
  }
}

async function persistState(state: PersonalState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function PersonalProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<PersonalState>({ budget: null, expenses: [] });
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

  const updateState = useCallback(async (next: PersonalState) => {
    setState(next);
    await persistState(next);
  }, []);

  const setBudget = useCallback(
    async (amount: number) => {
      await updateState({ ...state, budget: amount });
    },
    [state, updateState],
  );

  const addExpense = useCallback(
    async (amount: number, reason: string) => {
      const expense: Expense = {
        id: genId(),
        amount,
        reason: reason.trim(),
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
    await updateState({ budget: null, expenses: [] });
  }, [updateState]);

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

  const value: PersonalContextValue = {
    ...state,
    hydrated,
    totalSpent,
    remaining,
    progress,
    isLowBudget,
    isOverBudget,
    setBudget,
    addExpense,
    removeExpense,
    resetAll,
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
