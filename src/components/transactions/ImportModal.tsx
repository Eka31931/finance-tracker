import { useRef, useState } from 'react';
import type { TransactionDraft } from '../../types';
import { getCategory } from '../../constants/categories';
import { useFinance } from '../../context/FinanceContext';
import { useToast } from '../../context/ToastContext';
import { parseTinkoffStatement, splitDuplicates } from '../../services/tinkoffImport';
import { formatShortDate, formatSigned } from '../../utils/format';
import { Modal } from '../common/Modal';

interface ImportModalProps {
  onClose: () => void;
}

interface Analysis {
  fresh: TransactionDraft[];
  duplicates: TransactionDraft[];
  skipped: number;
  total: number;
}

const PREVIEW_LIMIT = 100;

export function ImportModal({ onClose }: ImportModalProps) {
  const { transactions, addManyTransactions } = useFinance();
  const { showToast } = useToast();

  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const outcome = parseTinkoffStatement(buffer);

      if (outcome.error) {
        setError(outcome.error);
        setAnalysis(null);
        return;
      }
      if (outcome.rows.length === 0) {
        setError('В выписке не нашлось ни одной операции.');
        setAnalysis(null);
        return;
      }

      const { fresh, duplicates } = splitDuplicates(outcome.rows, transactions);
      setAnalysis({ fresh, duplicates, skipped: outcome.skipped, total: outcome.rows.length });
    } catch {
      setError('Не удалось прочитать файл. Убедитесь, что это CSV-выписка Т-Банка.');
      setAnalysis(null);
    }
  }

  function handleConfirm() {
    if (!analysis || analysis.fresh.length === 0) return;
    addManyTransactions(analysis.fresh);
    showToast(`Импортировано операций: ${analysis.fresh.length}`, 'success');
    onClose();
  }

  function reset() {
    setAnalysis(null);
    setError(null);
    setFileName(null);
  }

  const preview = analysis ? [...analysis.fresh, ...analysis.duplicates].slice(0, PREVIEW_LIMIT) : [];
  const freshSet = new Set(analysis?.fresh);

  return (
    <Modal title="Импорт выписки Т-Банка" onClose={onClose}>
      {!analysis ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-medium text-slate-700">Как получить выписку:</p>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>Откройте приложение или сайт Т-Банка.</li>
              <li>Выберите счёт или карту → «Выписка» / история операций.</li>
              <li>Выгрузите операции в формате <span className="font-medium">CSV</span>.</li>
              <li>Загрузите файл ниже.</li>
            </ol>
          </div>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              const file = event.dataTransfer.files?.[0];
              if (file) void handleFile(file);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragActive ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="mb-2 text-3xl" aria-hidden>
              📄
            </div>
            <p className="text-sm text-slate-500">Перетащите CSV-файл сюда или</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-3 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Выбрать файл
            </button>
            {fileName && !error && <p className="mt-3 text-xs text-slate-400">{fileName}</p>}
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv,text/plain"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
                event.target.value = '';
              }}
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>
          )}

          <p className="text-xs text-slate-400">
            Файл обрабатывается прямо в браузере и никуда не отправляется. Категории
            определяются автоматически — их можно поправить после импорта.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 px-2 py-3">
              <p className="text-xl font-bold text-emerald-600">{analysis.fresh.length}</p>
              <p className="text-xs text-slate-500">новых</p>
            </div>
            <div className="rounded-xl bg-slate-100 px-2 py-3">
              <p className="text-xl font-bold text-slate-600">{analysis.duplicates.length}</p>
              <p className="text-xs text-slate-500">дубликаты</p>
            </div>
            <div className="rounded-xl bg-slate-100 px-2 py-3">
              <p className="text-xl font-bold text-slate-600">{analysis.skipped}</p>
              <p className="text-xs text-slate-500">пропущено</p>
            </div>
          </div>

          {analysis.fresh.length === 0 && (
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              Все операции из файла уже есть в приложении — добавлять нечего.
            </p>
          )}

          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {preview.map((draft, index) => {
              const category = getCategory(draft.category);
              const isDuplicate = !freshSet.has(draft);
              return (
                <div
                  key={index}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${
                    isDuplicate ? 'border-slate-100 bg-slate-50 opacity-60' : 'border-slate-100 bg-white'
                  }`}
                >
                  <span className="text-lg" aria-hidden>
                    {category.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-slate-700">
                      {draft.comment || category.label}
                    </p>
                    <p className="text-xs text-slate-400">
                      {category.label} · {formatShortDate(draft.date)}
                      {isDuplicate && ' · уже добавлено'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      draft.type === 'income' ? 'text-emerald-600' : 'text-slate-700'
                    }`}
                  >
                    {formatSigned(draft.amount, draft.type)}
                  </span>
                </div>
              );
            })}
            {analysis.total > PREVIEW_LIMIT && (
              <p className="pt-1 text-center text-xs text-slate-400">
                Показаны первые {PREVIEW_LIMIT} из {analysis.total}. Импортируются все новые.
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={reset}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Другой файл
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={analysis.fresh.length === 0}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Импортировать ({analysis.fresh.length})
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
