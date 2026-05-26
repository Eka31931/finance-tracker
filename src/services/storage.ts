import type { Transaction } from '../types';
import { getDemoTransactions } from '../data/demoData';

const STORAGE_KEY = 'finance-tracker:transactions:v1';

/** Базовая проверка, что объект похож на сохранённую операцию. */
function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.amount === 'number' &&
    typeof t.category === 'string' &&
    typeof t.date === 'string' &&
    typeof t.comment === 'string'
  );
}

/**
 * Загружает операции из localStorage.
 * При самом первом запуске (ключа ещё нет) подставляет демо-данные и сохраняет их.
 */
export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null) {
      const demo = getDemoTransactions();
      saveTransactions(demo);
      return demo;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTransaction);
  } catch (error) {
    console.error('Не удалось прочитать данные из localStorage:', error);
    return [];
  }
}

/** Сохраняет операции в localStorage. */
export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error('Не удалось сохранить данные в localStorage:', error);
  }
}
