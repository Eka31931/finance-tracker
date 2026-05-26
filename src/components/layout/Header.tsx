export type TabKey = 'dashboard' | 'transactions' | 'analytics';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: string;
}

const TABS: TabConfig[] = [
  { key: 'dashboard', label: 'Обзор', icon: '🏠' },
  { key: 'transactions', label: 'Операции', icon: '📋' },
  { key: 'analytics', label: 'Аналитика', icon: '📊' },
];

interface HeaderProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  onAdd: () => void;
  onImport: () => void;
}

/** Верхняя панель: логотип, навигация по разделам, импорт и добавление. */
export function Header({ activeTab, onTabChange, onAdd, onImport }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur">
      <div className="mx-auto max-w-3xl px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 18c4-2 6-9 9-9s3 5 7 5" />
                <circle cx="20" cy="9" r="1.6" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">Финансы</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onImport}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:px-4"
              title="Импорт выписки Т-Банка"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5" />
                <path d="M12 15V3" />
              </svg>
              <span className="hidden sm:inline">Импорт</span>
            </button>

            <button
              type="button"
              onClick={onAdd}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:px-4"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span className="hidden sm:inline">Добавить</span>
            </button>
          </div>
        </div>

        <nav className="flex gap-1 pb-2" aria-label="Разделы">
          {TABS.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                <span aria-hidden>{tab.icon}</span>
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
