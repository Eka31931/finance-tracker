import type { CategoryId, Transaction, TransactionFilters } from '../types';

/** Сумма доходов и расходов за набор операций. */
export interface Totals {
  income: number;
  expense: number;
}

/** Доля одной категории в расходах. */
export interface CategoryStat {
  categoryId: CategoryId;
  total: number;
  /** Процент от всех расходов набора (0–100). */
  percent: number;
}

/** Доходы и расходы за один календарный месяц. */
export interface MonthlyStat {
  /** Ключ месяца `YYYY-MM`. */
  key: string;
  income: number;
  expense: number;
}

/** Ключ месяца `YYYY-MM` из ISO-даты. */
export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

/** Ключ текущего месяца `YYYY-MM`. */
export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/** Человекочитаемое название месяца: `май 2026`. */
export function formatMonthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric',
  });
}

/** Короткое название месяца для осей диаграмм: `май`. */
export function formatMonthShort(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('ru-RU', { month: 'short' });
}

/** Текущий баланс: доходы минус расходы по всем операциям. */
export function getBalance(transactions: Transaction[]): number {
  return transactions.reduce(
    (sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount),
    0,
  );
}

/** Суммарные доходы и расходы по набору операций. */
export function getTotals(transactions: Transaction[]): Totals {
  return transactions.reduce<Totals>(
    (acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );
}

/** Операции, попадающие в конкретный месяц. */
export function filterByMonth(transactions: Transaction[], monthKey: string): Transaction[] {
  return transactions.filter((t) => getMonthKey(t.date) === monthKey);
}

/** Применяет фильтры месяца, типа и категории. */
export function applyFilters(
  transactions: Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  return transactions.filter((t) => {
    if (filters.month !== 'all' && getMonthKey(t.date) !== filters.month) return false;
    if (filters.type !== 'all' && t.type !== filters.type) return false;
    if (filters.category !== 'all' && t.category !== filters.category) return false;
    return true;
  });
}

/** Сортировка по дате (новые сверху), затем по позиции добавления. */
export function sortByDateDesc(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Список месяцев, в которых есть операции (новые сверху). */
export function getAvailableMonths(transactions: Transaction[]): string[] {
  const months = new Set(transactions.map((t) => getMonthKey(t.date)));
  return [...months].sort((a, b) => (a < b ? 1 : -1));
}

/** Разбивка расходов по категориям, отсортированная по убыванию суммы. */
export function getExpensesByCategory(transactions: Transaction[]): CategoryStat[] {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const total = expenses.reduce((sum, t) => sum + t.amount, 0);

  const byCategory = new Map<CategoryId, number>();
  for (const t of expenses) {
    byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount);
  }

  return [...byCategory.entries()]
    .map(([categoryId, amount]) => ({
      categoryId,
      total: amount,
      percent: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Доходы и расходы по месяцам за последние `months` месяцев (включая текущий). */
export function getMonthlySeries(transactions: Transaction[], months = 6): MonthlyStat[] {
  const now = new Date();
  const series: MonthlyStat[] = [];
  const indexByKey = new Map<string, number>();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    indexByKey.set(key, series.length);
    series.push({ key, income: 0, expense: 0 });
  }

  for (const t of transactions) {
    const index = indexByKey.get(getMonthKey(t.date));
    if (index === undefined) continue;
    if (t.type === 'income') series[index].income += t.amount;
    else series[index].expense += t.amount;
  }

  return series;
}
