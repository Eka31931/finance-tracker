import type { Transaction, TransactionDraft } from '../types';

/** ISO-дата `YYYY-MM-DD` для дня в месяце со смещением от текущего. */
function dayInMonth(monthOffset: number, day: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

/**
 * Демо-операции за три месяца (текущий и два предыдущих).
 * Подставляются при самом первом запуске, чтобы интерфейс не был пустым.
 */
export function getDemoTransactions(): Transaction[] {
  const drafts: TransactionDraft[] = [];

  // Повторяющиеся операции для каждого из трёх месяцев.
  for (const offset of [-2, -1, 0]) {
    drafts.push(
      { type: 'income', amount: 145000, category: 'salary', date: dayInMonth(offset, 5), comment: 'Зарплата' },
      { type: 'expense', amount: 42000, category: 'housing', date: dayInMonth(offset, 7), comment: 'Аренда квартиры' },
      { type: 'expense', amount: 18500, category: 'food', date: dayInMonth(offset, 9), comment: 'Продукты на неделю' },
      { type: 'expense', amount: 3200, category: 'transport', date: dayInMonth(offset, 11), comment: 'Проездной' },
      { type: 'expense', amount: 1190, category: 'subscriptions', date: dayInMonth(offset, 12), comment: 'Подписки на сервисы' },
      { type: 'expense', amount: 6400, category: 'entertainment', date: dayInMonth(offset, 18), comment: 'Кино и кафе' },
    );
  }

  // Дополнительные разовые операции в текущем месяце.
  drafts.push(
    { type: 'expense', amount: 4300, category: 'health', date: dayInMonth(0, 14), comment: 'Аптека' },
    { type: 'expense', amount: 9800, category: 'food', date: dayInMonth(0, 20), comment: 'Доставка продуктов' },
    { type: 'income', amount: 25000, category: 'other', date: dayInMonth(0, 22), comment: 'Подработка' },
    { type: 'expense', amount: 2600, category: 'transport', date: dayInMonth(0, 23), comment: 'Такси' },
    { type: 'expense', amount: 5500, category: 'kids', date: dayInMonth(0, 8), comment: 'Кружок по футболу (сын)' },
    { type: 'expense', amount: 7300, category: 'shopping', date: dayInMonth(0, 16), comment: 'Заказ на Wildberries' },
    { type: 'expense', amount: 32000, category: 'travel', date: dayInMonth(0, 19), comment: 'Авиабилеты' },
  );

  return drafts.map((draft, index) => ({
    ...draft,
    id: `demo-${index + 1}`,
  }));
}
