import type { CategoryStat } from '../../utils/stats';
import { getCategory } from '../../constants/categories';
import { formatCurrency } from '../../utils/format';
import { EmptyState } from '../common/EmptyState';

interface CategoryBreakdownProps {
  stats: CategoryStat[];
}

/** Горизонтальные полосы: доля каждой категории в расходах. */
export function CategoryBreakdown({ stats }: CategoryBreakdownProps) {
  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-800">Расходы по категориям</h2>

      {stats.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon="📊"
            title="Нет расходов за период"
            description="Когда появятся расходы, здесь будет их разбивка по категориям."
          />
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {stats.map((stat) => {
            const category = getCategory(stat.categoryId);
            return (
              <li key={stat.categoryId}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span aria-hidden>{category.icon}</span>
                    {category.label}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums text-slate-800">
                      {formatCurrency(stat.total)}
                    </span>
                    <span className="w-10 text-right text-xs text-slate-400">
                      {stat.percent.toFixed(0)}%
                    </span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(stat.percent, 2)}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
