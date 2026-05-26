import { useToast } from '../../context/ToastContext';
import type { ToastType } from '../../context/ToastContext';

const STYLES: Record<ToastType, { wrap: string; icon: string }> = {
  success: { wrap: 'border-emerald-200 bg-emerald-50 text-emerald-800', icon: '✅' },
  error: { wrap: 'border-rose-200 bg-rose-50 text-rose-800', icon: '⛔' },
  info: { wrap: 'border-sky-200 bg-sky-50 text-sky-800', icon: 'ℹ️' },
};

/** Стек всплывающих уведомлений в правом верхнем углу. */
export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[70] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end">
      {toasts.map((toast) => {
        const style = STYLES[toast.type];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-lg animate-toast-in ${style.wrap}`}
            role="status"
          >
            <span aria-hidden>{style.icon}</span>
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-current/60 transition hover:opacity-70"
              aria-label="Закрыть уведомление"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}
