import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Transaction, TransactionDraft } from '../types';
import { loadTransactions, saveTransactions } from '../services/storage';

interface FinanceContextValue {
  transactions: Transaction[];
  addTransaction: (draft: TransactionDraft) => void;
  addManyTransactions: (drafts: TransactionDraft[]) => void;
  updateTransaction: (id: string, draft: TransactionDraft) => void;
  deleteTransaction: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextValue | undefined>(undefined);

/** Генерирует уникальный идентификатор операции. */
function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());

  // Любое изменение списка сразу сохраняется в localStorage.
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const addTransaction = useCallback((draft: TransactionDraft) => {
    setTransactions((prev) => [{ ...draft, id: generateId() }, ...prev]);
  }, []);

  const addManyTransactions = useCallback((drafts: TransactionDraft[]) => {
    if (drafts.length === 0) return;
    setTransactions((prev) => [
      ...drafts.map((draft) => ({ ...draft, id: generateId() })),
      ...prev,
    ]);
  }, []);

  const updateTransaction = useCallback((id: string, draft: TransactionDraft) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...draft, id } : t)));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        addTransaction,
        addManyTransactions,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

/** Доступ к операциям и действиям над ними. */
// eslint-disable-next-line react-refresh/only-export-components
export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance должен использоваться внутри <FinanceProvider>');
  }
  return ctx;
}
