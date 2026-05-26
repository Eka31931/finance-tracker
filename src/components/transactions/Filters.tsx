import type { CategoryId, TransactionFilters, TransactionType } from '../../types';
import { CATEGORIES } from '../../constants/categories';
import { formatMonthLabel } from '../../utils/stats';

interface FiltersProps {
  filters: TransactionFilters;
  availableMonths: string[];
  onChange: (filters: TransactionFilters) => void;
  onReset: () => void;
}

const selectClass =
  'w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

/** Панель фильтров операций: месяц, тип, категория. */
export function Filters({ filters, availableMonths, onChange, onReset }: FiltersProps) {
  const isDirty =
    filters.month !== 'all' || filters.type !== 'all' || filters.category !== 'all';

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Месяц</span>
          <select
            className={selectClass}
            value={filters.month}
            onChange={(event) => onChange({ ...filters, month: event.target.value })}
          >
            <option value="all">Все месяцы</option>
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {formatMonthLabel(month)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Тип</span>
          <select
            className={selectClass}
            value={filters.type}
            onChange={(event) =>
              onChange({ ...filters, type: event.target.value as TransactionType | 'all' })
            }
          >
            <option value="all">Все операции</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-500">Категория</span>
          <select
            className={selectClass}
            value={filters.category}
            onChange={(event) =>
              onChange({ ...filters, category: event.target.value as CategoryId | 'all' })
            }
          >
            <option value="all">Все категории</option>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isDirty && (
        <button
          type="button"
          onClick={onReset}
          className="mt-3 text-sm font-medium text-indigo-600 transition hover:text-indigo-700"
        >
          Сбросить фильтры
        </button>
      )}
    </div>
  );
}
