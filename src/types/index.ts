/** Тип финансовой операции. */
export type TransactionType = 'income' | 'expense';

/** Идентификаторы доступных категорий. */
export type CategoryId =
  | 'food'
  | 'transport'
  | 'housing'
  | 'entertainment'
  | 'health'
  | 'subscriptions'
  | 'kids'
  | 'shopping'
  | 'travel'
  | 'salary'
  | 'other';

/** Финансовая операция (доход или расход). */
export interface Transaction {
  id: string;
  type: TransactionType;
  /** Сумма в рублях, всегда положительное число. */
  amount: number;
  category: CategoryId;
  /** Дата в формате ISO `YYYY-MM-DD`. */
  date: string;
  comment: string;
}

/** Операция без идентификатора — то, что приходит из формы. */
export type TransactionDraft = Omit<Transaction, 'id'>;

/** Описание категории для UI. */
export interface Category {
  id: CategoryId;
  label: string;
  /** Эмодзи-иконка. */
  icon: string;
  /** К какому типу операций применима категория. */
  type: TransactionType | 'both';
  /** HEX-цвет для диаграмм и акцентов. */
  color: string;
}

/** Набор активных фильтров списка операций. */
export interface TransactionFilters {
  /** Ключ месяца `YYYY-MM` либо `'all'`. */
  month: string;
  /** Тип операции либо `'all'`. */
  type: TransactionType | 'all';
  /** Категория либо `'all'`. */
  category: CategoryId | 'all';
}
