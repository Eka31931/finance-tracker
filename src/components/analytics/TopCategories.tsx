import type { CategoryStat } from '../../utils/stats';
import { getCategory } from '../../constants/categories';
import { formatCurrency } from '../../utils/format';

interface TopCategoriesProps {
  stats: CategoryStat[];
  limit?: number;
}

const MEDALS = ['🥇', '🥈', '🥉'];

/** Топ категорий расходов по сумме. */
export function TopCategories({ stats, limit = 3 }: TopCategoriesProps) {
  const top = stats.slice(0, limit);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-800">Топ категорий расходов</h2>

      {top.length === 0 ? (
        <p className="mt-4 text-center text-sm text-slate-400">Пока нет данных о расходах.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {top.map((stat, index) => {
            const category = getCategory(stat.categoryId);
            return (
              <li
                key={stat.categoryId}
                className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
              >
                <span className="text-lg" aria-hidden>
                  {MEDALS[index] ?? '•'}
                </span>
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-base"
                  style={{ backgroundColor: `${category.color}1a` }}
                  aria-hidden
                >
                  {category.icon}
                </span>
                <span className="flex-1 text-sm font-medium text-slate-700">{category.label}</span>
                <span className="text-sm font-semibold tabular-nums text-slate-800">
                  {formatCurrency(stat.total)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
