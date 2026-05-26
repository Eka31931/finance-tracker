import type { CategoryId, Transaction, TransactionDraft, TransactionType } from '../types';

/**
 * Разбор CSV-выписки Т-Банка (бывш. Тинькофф) на стороне браузера.
 *
 * Формат выписки: разделитель `;`, десятичная запятая, кодировка обычно
 * Windows-1251 (иногда UTF-8). Ключевые колонки: «Дата операции»,
 * «Сумма операции», «Статус», «Категория», «Описание».
 */

export interface ParseOutcome {
  /** Успешно распознанные операции. */
  rows: TransactionDraft[];
  /** Сколько строк пропущено (неуспешные операции, нулевые суммы, мусор). */
  skipped: number;
  /** Текст ошибки, если файл вообще не похож на выписку. */
  error?: string;
}

/** Правило сопоставления категории Т-Банка с категорией приложения. */
interface CategoryRule {
  category: CategoryId;
  keywords: string[];
}

// Порядок важен: правила проверяются сверху вниз, берётся первое совпадение.
const EXPENSE_RULES: CategoryRule[] = [
  {
    category: 'kids',
    keywords: [
      'кружок', 'кружк', 'секци', 'детск', 'для детей', 'школа', 'садик',
      'детский сад', 'няня', 'игрушк', 'репетитор', 'развивающ',
    ],
  },
  {
    category: 'travel',
    keywords: [
      'путешеств', 'авиа', 'авиабилет', 'отель', 'гостиниц', 'хостел',
      'туризм', 'тур ', 'booking', 'aviasales', 'airbnb', 'ж/д билет', 'поезд',
    ],
  },
  {
    category: 'shopping',
    keywords: [
      'wildberries', 'вайлдберр', 'ozon', 'озон', 'маркетплейс', 'aliexpress',
      'алиэкспресс', 'мегамаркет', 'яндекс маркет', 'покупк', 'шопинг',
      'одежд', 'обувь', 'dns', 'днс', 'эльдорадо', 'м.видео', 'мвидео',
    ],
  },
  {
    category: 'food',
    keywords: [
      'супермаркет', 'продукт', 'фастфуд', 'фаст-фуд', 'ресторан', 'кафе',
      'кофе', 'еда', 'пятёроч', 'пятероч', 'магнит', 'перекрёст', 'перекрест',
      'лента', 'ашан', 'вкусвилл', 'столов', 'доставка еды', 'самокат еда',
    ],
  },
  {
    category: 'transport',
    keywords: [
      'транспорт', 'топлив', 'азс', 'заправ', 'бензин', 'такси', 'каршеринг',
      'метро', 'автобус', 'самокат', 'парков', 'проездн',
    ],
  },
  {
    category: 'housing',
    keywords: ['жкх', 'аренд', 'квартир', 'коммунал', 'ипотек', 'ремонт', 'мебель', 'жильё', 'жилье'],
  },
  {
    category: 'subscriptions',
    keywords: [
      'подписк', 'онлайн-сервис', 'связь', 'интернет', 'мобильн', 'телефон',
      'netflix', 'spotify', 'youtube', 'кинопоиск', 'яндекс плюс', 'apple',
      'google', 'облач', 'хостинг',
    ],
  },
  {
    category: 'entertainment',
    keywords: ['развлеч', 'кино', 'игр', 'спорт', 'фитнес', 'хобби', 'бар', 'клуб', 'концерт', 'музе'],
  },
  {
    category: 'health',
    keywords: ['аптек', 'здоров', 'медиц', 'клиник', 'врач', 'стоматол', 'красот', 'космет'],
  },
];

const INCOME_SALARY_RE = /зарплат|аванс|оклад|\bзп\b/;

/** Декодирует файл: пробует UTF-8, при «кракозябрах» откатывается на Windows-1251. */
function decodeBuffer(buffer: ArrayBuffer): string {
  const utf8 = new TextDecoder('utf-8').decode(buffer);
  if (utf8.includes('Дата операции') || utf8.includes('Сумма операции')) {
    return utf8;
  }
  try {
    return new TextDecoder('windows-1251').decode(buffer);
  } catch {
    return utf8;
  }
}

/** Парсер CSV с поддержкой кавычек и экранирования `""`. */
function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Нормализует заголовок колонки для сопоставления. */
function normalizeHeader(value: string): string {
  return value.replace(/﻿/g, '').trim().toLowerCase();
}

/** Ищет индекс колонки: сначала по точному совпадению, затем по вхождению. */
function findColumn(headers: string[], candidates: string[]): number {
  for (const candidate of candidates) {
    const exact = headers.findIndex((h) => h === candidate);
    if (exact !== -1) return exact;
  }
  for (const candidate of candidates) {
    const partial = headers.findIndex((h) => h.includes(candidate));
    if (partial !== -1) return partial;
  }
  return -1;
}

/** «1 234,56» / «−1 234,56» → число. */
function parseAmount(raw: string): number {
  const cleaned = raw
    .replace(/−/g, '-')
    .replace(/[\s  ]/g, '')
    .replace(',', '.');
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : NaN;
}

/** «05.05.2026 14:30:00» → «2026-05-05». */
function parseDate(raw: string): string | null {
  const datePart = raw.trim().split(' ')[0];
  const match = datePart.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!match) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

/** Подбирает категорию приложения по полям выписки. */
function mapCategory(tinkoffCategory: string, description: string, type: TransactionType): CategoryId {
  const haystack = `${tinkoffCategory} ${description}`.toLowerCase();

  if (type === 'income') {
    return INCOME_SALARY_RE.test(haystack) ? 'salary' : 'other';
  }

  for (const rule of EXPENSE_RULES) {
    if (rule.keywords.some((keyword) => haystack.includes(keyword))) {
      return rule.category;
    }
  }
  return 'other';
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Разбирает выписку Т-Банка из загруженного файла. */
export function parseTinkoffStatement(buffer: ArrayBuffer): ParseOutcome {
  const text = decodeBuffer(buffer);
  if (text.trim() === '') {
    return { rows: [], skipped: 0, error: 'Файл пустой.' };
  }

  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const semicolons = (firstLine.match(/;/g) ?? []).length;
  const commas = (firstLine.match(/,/g) ?? []).length;
  const delimiter = semicolons >= commas ? ';' : ',';

  const table = parseCsv(text, delimiter);
  if (table.length < 2) {
    return { rows: [], skipped: 0, error: 'В файле нет операций.' };
  }

  const headers = table[0].map(normalizeHeader);
  const dateIdx = findColumn(headers, ['дата операции', 'дата платежа']);
  const amountIdx = findColumn(headers, ['сумма операции', 'сумма платежа']);
  const statusIdx = findColumn(headers, ['статус']);
  const categoryIdx = findColumn(headers, ['категория']);
  const descIdx = findColumn(headers, ['описание']);

  if (dateIdx === -1 || amountIdx === -1) {
    return {
      rows: [],
      skipped: 0,
      error: 'Не похоже на выписку Т-Банка: нет колонок «Дата операции» и «Сумма операции». Сохраните выписку в формате CSV.',
    };
  }

  const rows: TransactionDraft[] = [];
  let skipped = 0;

  for (let i = 1; i < table.length; i++) {
    const cells = table[i];
    if (cells.length === 1 && cells[0].trim() === '') continue;

    // Только успешно проведённые операции.
    if (statusIdx !== -1) {
      const status = (cells[statusIdx] ?? '').trim().toUpperCase();
      if (status && status !== 'OK') {
        skipped++;
        continue;
      }
    }

    const amount = parseAmount(cells[amountIdx] ?? '');
    const date = parseDate(cells[dateIdx] ?? '');
    if (!date || Number.isNaN(amount) || amount === 0) {
      skipped++;
      continue;
    }

    const type: TransactionType = amount < 0 ? 'expense' : 'income';
    const tinkoffCategory = categoryIdx !== -1 ? (cells[categoryIdx] ?? '').trim() : '';
    const description = descIdx !== -1 ? (cells[descIdx] ?? '').trim() : '';

    rows.push({
      type,
      amount: round2(Math.abs(amount)),
      category: mapCategory(tinkoffCategory, description, type),
      date,
      comment: description || tinkoffCategory,
    });
  }

  return { rows, skipped };
}

/** Ключ для поиска дублей операции. */
export function dedupKey(t: {
  date: string;
  type: TransactionType;
  amount: number;
  comment: string;
}): string {
  return `${t.date}|${t.type}|${t.amount.toFixed(2)}|${t.comment.trim().toLowerCase()}`;
}

/** Делит распознанные операции на новые и совпадающие с уже сохранёнными. */
export function splitDuplicates(
  drafts: TransactionDraft[],
  existing: Transaction[],
): { fresh: TransactionDraft[]; duplicates: TransactionDraft[] } {
  const seen = new Set(existing.map(dedupKey));
  const fresh: TransactionDraft[] = [];
  const duplicates: TransactionDraft[] = [];

  for (const draft of drafts) {
    if (seen.has(dedupKey(draft))) duplicates.push(draft);
    else fresh.push(draft);
  }
  return { fresh, duplicates };
}
