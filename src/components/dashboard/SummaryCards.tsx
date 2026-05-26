import { formatCurrency } from '../../utils/format';
import { formatMonthLabel, getCurrentMonthKey } from '../../utils/stats';

interface SummaryCardsProps {
  balance: number;
  monthIncome: number;
  monthExpense: number;
}

/** Три карточки сводки: общий баланс и доходы/расходы текущего месяца. */
export function SummaryCards({ balance, monthIncome, monthExpense }: SummaryCardsProps) {
  const monthLabel = formatMonthLabel(getCurrentMonthKey());

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {/* Баланс */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-sm sm:col-span-3">
        <p className="text-sm font-medium text-indigo-100">Общий баланс</p>
        <p className="mt-1 text-3xl font-bold tabular-nums sm:text-4xl">
          {formatCurrency(balance)}
        </p>
      </div>

      {/* Доходы за месяц */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </span>
          <p className="text-sm font-medium text-slate-500">Доходы за месяц</p>
        </div>
        <p className="mt-3 text-2xl font-bold tabular-nums text-emerald-600">
          {formatCurrency(monthIncome)}
        </p>
        <p className="mt-1 text-xs capitalize text-slate-400">{monthLabel}</p>
      </div>

      {/* Расходы за месяц */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </span>
          <p className="text-sm font-medium text-slate-500">Расходы за месяц</p>
        </div>
        <p className="mt-3 text-2xl font-bold tabular-nums text-rose-500">
          {formatCurrency(monthExpense)}
        </p>
        <p className="mt-1 text-xs capitalize text-slate-400">{monthLabel}</p>
      </div>

      {/* Сбережения за месяц */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </span>
          <p className="text-sm font-medium text-slate-500">Остаток за месяц</p>
        </div>
        <p
          className={`mt-3 text-2xl font-bold tabular-nums ${
            monthIncome - monthExpense >= 0 ? 'text-slate-800' : 'text-rose-500'
          }`}
        >
          {formatCurrency(monthIncome - monthExpense)}
        </p>
        <p className="mt-1 text-xs capitalize text-slate-400">{monthLabel}</p>
      </div>
    </div>
  );
}
