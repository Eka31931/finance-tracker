import type { Category, CategoryId, TransactionType } from '../types';

/** Полный список категорий приложения. */
export const CATEGORIES: Category[] = [
  { id: 'food', label: 'Еда', icon: '🍔', type: 'expense', color: '#f97316' },
  { id: 'transport', label: 'Транспорт', icon: '🚗', type: 'expense', color: '#3b82f6' },
  { id: 'housing', label: 'Жильё', icon: '🏠', type: 'expense', color: '#8b5cf6' },
  { id: 'entertainment', label: 'Развлечения', icon: '🎬', type: 'expense', color: '#ec4899' },
  { id: 'health', label: 'Здоровье', icon: '💊', type: 'expense', color: '#14b8a6' },
  { id: 'subscriptions', label: 'Подписки', icon: '📺', type: 'expense', color: '#f43f5e' },
  { id: 'kids', label: 'Дети', icon: '🎒', type: 'expense', color: '#eab308' },
  { id: 'shopping', label: 'Покупки', icon: '🛍️', type: 'expense', color: '#0ea5e9' },
  { id: 'travel', label: 'Путешествия', icon: '✈️', type: 'expense', color: '#06b6d4' },
  { id: 'salary', label: 'Зарплата', icon: '💰', type: 'income', color: '#22c55e' },
  { id: 'other', label: 'Другое', icon: '📦', type: 'both', color: '#64748b' },
];

/** Быстрый доступ к категории по идентификатору. */
export const CATEGORY_MAP: Record<CategoryId, Category> = CATEGORIES.reduce(
  (map, category) => {
    map[category.id] = category;
    return map;
  },
  {} as Record<CategoryId, Category>,
);

/** Категория по id с безопасным запасным вариантом. */
export function getCategory(id: CategoryId): Category {
  return CATEGORY_MAP[id] ?? CATEGORY_MAP.other;
}

/** Категории, доступные для выбранного типа операции. */
export function getCategoriesForType(type: TransactionType): Category[] {
  return CATEGORIES.filter((category) => category.type === type || category.type === 'both');
}
