import { useMemo, useState } from 'react';
import type { CategoryId, Transaction, TransactionDraft, TransactionType } from '../../types';
import { getCategoriesForType } from '../../constants/categories';
import { useFinance } from '../../context/FinanceContext';
import { useToast } from '../../context/ToastContext';
import { todayISO } from '../../utils/format';
import { Modal } from '../common/Modal';

interface TransactionFormProps {
  /** Операция для редактирования; `null` — режим добавления. */
  editing: Transaction | null;
  onClose: () => void;
}

interface FormErrors {
  amount?: string;
  category?: string;
  date?: string;
}

/** Преобразует ввод суммы (`1 200,50`) в число. */
function parseAmount(raw: string): number {
  const normalized = raw.replace(/\s/g, '').replace(',', '.');
  const value = Number(normalized);
  return Number.isFinite(value) ? value : NaN;
}

export function TransactionForm({ editing, onClose }: TransactionFormProps) {
  const { addTransaction, updateTransaction } = useFinance();
  const { showToast } = useToast();

  const [type, setType] = useState<TransactionType>(editing?.type ?? 'expense');
  const [amount, setAmount] = useState<string>(editing ? String(editing.amount) : '');
  const [category, setCategory] = useState<CategoryId>(editing?.category ?? 'food');
  const [date, setDate] = useState<string>(editing?.date ?? todayISO());
  const [comment, setComment] = useState<string>(editing?.comment ?? '');
  const [errors, setErrors] = useState<FormErrors>({});

  const categories = useMemo(() => getCategoriesForType(type), [type]);

  /** При смене типа гарантируем, что выбранная категория ему соответствует. */
  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    const allowed = getCategoriesForType(nextType);
    if (!allowed.some((c) => c.id === category)) {
      setCategory(allowed[0].id);
    }
  }

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    const value = parseAmount(amount);

    if (amount.trim() === '') nextErrors.amount = 'Введите сумму';
    else if (Number.isNaN(value)) nextErrors.amount = 'Сумма должна быть числом';
    else if (value <= 0) nextErrors.amount = 'Сумма должна быть больше нуля';

    if (!category) nextErrors.category = 'Выберите категорию';
    if (!date) nextErrors.date = 'Укажите дату';

    return nextErrors;
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const draft: TransactionDraft = {
      type,
      amount: Math.round(parseAmount(amount) * 100) / 100,
      category,
      date,
      comment: comment.trim(),
    };

    if (editing) {
      updateTransaction(editing.id, draft);
      showToast('Операция обновлена', 'success');
    } else {
      addTransaction(draft);
      showToast('Операция добавлена', 'success');
    }
    onClose();
  }

  const inputBase =
    'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2';

  return (
    <Modal title={editing ? 'Редактировать операцию' : 'Новая операция'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Переключатель типа */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Расход
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Доход
          </button>
        </div>

        {/* Сумма */}
        <div>
          <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-slate-700">
            Сумма
          </label>
          <div className="relative">
            <input
              id="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className={`${inputBase} pr-9 ${
                errors.amount
                  ? 'border-rose-300 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
              }`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              ₽
            </span>
          </div>
          {errors.amount && <p className="mt-1.5 text-xs text-rose-500">{errors.amount}</p>}
        </div>

        {/* Категория */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Категория</span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                  category === c.id
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="text-lg" aria-hidden>
                  {c.icon}
                </span>
                {c.label}
              </button>
            ))}
          </div>
          {errors.category && <p className="mt-1.5 text-xs text-rose-500">{errors.category}</p>}
        </div>

        {/* Дата */}
        <div>
          <label htmlFor="date" className="mb-1.5 block text-sm font-medium text-slate-700">
            Дата
          </label>
          <input
            id="date"
            type="date"
            value={date}
            max={todayISO()}
            onChange={(event) => setDate(event.target.value)}
            className={`${inputBase} ${
              errors.date
                ? 'border-rose-300 focus:ring-rose-200'
                : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
            }`}
          />
          {errors.date && <p className="mt-1.5 text-xs text-rose-500">{errors.date}</p>}
        </div>

        {/* Комментарий */}
        <div>
          <label htmlFor="comment" className="mb-1.5 block text-sm font-medium text-slate-700">
            Комментарий <span className="text-slate-400">(необязательно)</span>
          </label>
          <textarea
            id="comment"
            rows={2}
            maxLength={200}
            placeholder="Например: продукты в Пятёрочке"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className={`${inputBase} resize-none border-slate-200 focus:border-indigo-400 focus:ring-indigo-100`}
          />
        </div>

        {/* Кнопки */}
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            {editing ? 'Сохранить' : 'Добавить'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
