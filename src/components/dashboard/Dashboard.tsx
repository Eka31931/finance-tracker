import { useMemo } from 'react';
import type { Transaction } from '../../types';
import { useFinance } from '../../context/FinanceContext';
import {
  filterByMonth,
  getBalance,
  getCurrentMonthKey,
  getTotals,
  sortByDateDesc,
} from '../../utils/stats';
import { EmptyState } from '../common/EmptyState';
import { TransactionItem } from '../transactions/TransactionItem';
import { SummaryCards } from './SummaryCards';

interface DashboardProps {
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onAdd: () => void;
  onShowAll: () => void;
}

const RECENT_LIMIT = 5;

/** Главный экран: сводка и последние операции. */
export function Dashboard({ onEdit, onDelete, onAdd, onShowAll }: DashboardProps) {
  const { transactions } = useFinance();

  const balance = useMemo(() => getBalance(transactions), [transactions]);

  const monthTotals = useMemo(
    () => getTotals(filterByMonth(transactions, getCurrentMonthKey())),
    [transactions],
  );

  const recent = useMemo(
    () => sortByDateDesc(transactions).slice(0, RECENT_LIMIT),
    [transactions],
  );

  return (
    <div className="space-y-6">
      <SummaryCards
        balance={balance}
        monthIncome={monthTotals.income}
        monthExpense={monthTotals.expense}
      />

      <section>
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-base font-semibold text-slate-800">Последние операции</h2>
          {transactions.length > RECENT_LIMIT && (
            <button
              type="button"
              onClick={onShowAll}
              className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
            >
              Все операции
            </button>
          )}
        </div>

        {recent.length > 0 ? (
          <div className="space-y-2">
            {recent.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                transaction={transaction}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="✨"
            title="Здесь появятся ваши операции"
            description="Добавьте первый доход или расход, чтобы увидеть баланс и аналитику."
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
      </section>
    </div>
  );
}
