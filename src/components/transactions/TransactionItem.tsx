import type { Transaction } from '../../types';
import { getCategory } from '../../constants/categories';
import { formatSigned, formatShortDate } from '../../utils/format';

interface TransactionItemProps {
  transaction: Transaction;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
}

/** Одна строка операции: иконка категории, описание, сумма и действия. */
export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const category = getCategory(transaction.category);
  const isIncome = transaction.type === 'income';

  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3 py-3 transition hover:border-slate-200 hover:shadow-sm">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
        style={{ backgroundColor: `${category.color}1a` }}
        aria-hidden
      >
        {category.icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-800">
          {transaction.comment || category.label}
        </p>
        <p className="truncate text-xs text-slate-400">
          {category.label} · {formatShortDate(transaction.date)}
        </p>
      </div>

      <div
        className={`shrink-0 text-sm font-semibold tabular-nums ${
          isIncome ? 'text-emerald-600' : 'text-slate-700'
        }`}
      >
        {formatSigned(transaction.amount, transaction.type)}
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-1 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(transaction)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
              aria-label="Редактировать операцию"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(transaction)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              aria-label="Удалить операцию"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
