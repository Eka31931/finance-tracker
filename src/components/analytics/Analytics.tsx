import { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  filterByMonth,
  getCurrentMonthKey,
  getExpensesByCategory,
  getMonthlySeries,
} from '../../utils/stats';
import { EmptyState } from '../common/EmptyState';
import { CategoryBreakdown } from './CategoryBreakdown';
import { MonthlyChart } from './MonthlyChart';
import { TopCategories } from './TopCategories';

type Period = 'month' | 'all';

interface AnalyticsProps {
  onAdd: () => void;
}

/** Экран «Аналитика»: разбивка по категориям, динамика и топ трат. */
export function Analytics({ onAdd }: AnalyticsProps) {
  const { transactions } = useFinance();
  const [period, setPeriod] = useState<Period>('month');

  const scoped = useMemo(
    () => (period === 'month' ? filterByMonth(transactions, getCurrentMonthKey()) : transactions),
    [transactions, period],
  );

  const categoryStats = useMemo(() => getExpensesByCategory(scoped), [scoped]);
  const monthlySeries = useMemo(() => getMonthlySeries(transactions, 6), [transactions]);

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon="📈"
        title="Аналитика появится позже"
        description="Добавьте операции — и здесь возникнут диаграммы расходов и доходов."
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
    );
  }

  return (
    <div className="space-y-4">
      {/* Переключатель периода */}
      <div className="flex justify-end">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => setPeriod('month')}
            className={`rounded-lg px-4 py-1.5 font-medium transition ${
              period === 'month' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            Этот месяц
          </button>
          <button
            type="button"
            onClick={() => setPeriod('all')}
            className={`rounded-lg px-4 py-1.5 font-medium transition ${
              period === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            Всё время
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CategoryBreakdown stats={categoryStats} />
        <TopCategories stats={categoryStats} />
      </div>

      <MonthlyChart series={monthlySeries} />
    </div>
  );
}
