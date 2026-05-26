import { useMemo, useState } from 'react';
import type { Transaction, TransactionFilters } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import {
  applyFilters,
  getAvailableMonths,
  getTotals,
  sortByDateDesc,
} from '../../utils/stats';
import { formatCurrency } from '../../utils/format';
import { EmptyState } from '../common/EmptyState';
import { Filters } from './Filters';
import { TransactionItem } from './TransactionItem';

interface TransactionsViewProps {
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onAdd: () => void;
}

const DEFAULT_FILTERS: TransactionFilters = { month: 'all', type: 'all', category: 'all' };

/** Экран «Операции»: фильтры, итоги по выборке и список с действиями. */
export function TransactionsView({ onEdit, onDelete, onAdd }: TransactionsViewProps) {
  const { transactions } = useFinance();
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);

  const availableMonths = useMemo(() => getAvailableMonths(transactions), [transactions]);

  const filtered = useMemo(
    () => sortByDateDesc(applyFilters(transactions, filters)),
    [transactions, filters],
  );

  const totals = useMemo(() => getTotals(filtered), [filtered]);
  const hasAnyTransactions = transactions.length > 0;

  return (
    <div className="space-y-4">
      <Filters
        filters={filters}
        availableMonths={availableMonths}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm">
          <span className="text-slate-500">
            Найдено операций: <span className="font-semibold text-slate-700">{filtered.length}</span>
          </span>
          <span className="flex gap-4">
            <span className="text-emerald-600">+{formatCurrency(totals.income)}</span>
            <span className="text-rose-500">−{formatCurrency(totals.expense)}</span>
          </span>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((transaction) => (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : hasAnyTransactions ? (
        <EmptyState
          icon="🔍"
          title="Ничего не найдено"
          description="Под выбранные фильтры нет операций. Попробуйте изменить условия."
        />
      ) : (
        <EmptyState
          icon="💸"
          title="Пока нет операций"
          description="Добавьте первый доход или расход, чтобы начать учёт."
          action={
            <button
              type="button"
              onClick={onAdd}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Добавить операцию
            </button>
          }
        />
      )}
    </div>
  );
}
