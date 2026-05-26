import type { MonthlyStat } from '../../utils/stats';
import { formatMonthShort } from '../../utils/stats';
import { formatCurrency } from '../../utils/format';

interface MonthlyChartProps {
  series: MonthlyStat[];
}

/** Столбчатая диаграмма доходов и расходов по месяцам. */
export function MonthlyChart({ series }: MonthlyChartProps) {
  const max = Math.max(1, ...series.map((m) => Math.max(m.income, m.expense)));
  const hasData = series.some((m) => m.income > 0 || m.expense > 0);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-800">Доходы и расходы по месяцам</h2>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden /> Доходы
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden /> Расходы
          </span>
        </div>
      </div>

      {hasData ? (
        <div className="mt-6 flex items-end justify-between gap-2 sm:gap-4">
          {series.map((month) => (
            <div key={month.key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-40 w-full items-end justify-center gap-1">
                <div
                  className="group relative w-1/2 max-w-[18px] rounded-t-md bg-emerald-500 transition-all"
                  style={{ height: `${(month.income / max) * 100}%` }}
                >
                  <Tooltip value={month.income} label="Доход" />
                </div>
                <div
                  className="group relative w-1/2 max-w-[18px] rounded-t-md bg-rose-400 transition-all"
                  style={{ height: `${(month.expense / max) * 100}%` }}
                >
                  <Tooltip value={month.expense} label="Расход" />
                </div>
              </div>
              <span className="text-[11px] capitalize text-slate-500">
                {formatMonthShort(month.key)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-center text-sm text-slate-400">
          Недостаточно данных за последние месяцы.
        </p>
      )}
    </section>
  );
}

function Tooltip({ value, label }: { value: number; label: string }) {
  return (
    <span className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-2 py-1 text-[11px] text-white opacity-0 transition group-hover:block group-hover:opacity-100">
      {label}: {formatCurrency(value)}
    </span>
  );
}
