import { useState } from 'react';
import type { Transaction } from './types';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { Header } from './components/layout/Header';
import type { TabKey } from './components/layout/Header';
import { Dashboard } from './components/dashboard/Dashboard';
import { TransactionsView } from './components/transactions/TransactionsView';
import { TransactionForm } from './components/transactions/TransactionForm';
import { ImportModal } from './components/transactions/ImportModal';
import { Analytics } from './components/analytics/Analytics';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { ToastContainer } from './components/common/ToastContainer';
import { getCategory } from './constants/categories';
import { formatCurrency } from './utils/format';

function AppContent() {
  const { deleteTransaction } = useFinance();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(transaction: Transaction) {
    setEditing(transaction);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    deleteTransaction(pendingDelete.id);
    setPendingDelete(null);
    showToast('Операция удалена', 'info');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAdd={openAdd}
        onImport={() => setImportOpen(true)}
      />

      <main className="mx-auto max-w-3xl px-4 py-6">
        <div key={activeTab} className="animate-fade-in">
          {activeTab === 'dashboard' && (
            <Dashboard
              onEdit={openEdit}
              onDelete={setPendingDelete}
              onAdd={openAdd}
              onShowAll={() => setActiveTab('transactions')}
            />
          )}
          {activeTab === 'transactions' && (
            <TransactionsView onEdit={openEdit} onDelete={setPendingDelete} onAdd={openAdd} />
          )}
          {activeTab === 'analytics' && <Analytics onAdd={openAdd} />}
        </div>
      </main>

      {formOpen && <TransactionForm editing={editing} onClose={closeForm} />}

      {importOpen && <ImportModal onClose={() => setImportOpen(false)} />}

      {pendingDelete && (
        <ConfirmDialog
          title="Удалить операцию?"
          message={`«${pendingDelete.comment || getCategory(pendingDelete.category).label}» на сумму ${formatCurrency(
            pendingDelete.amount,
          )}. Действие нельзя отменить.`}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <FinanceProvider>
        <AppContent />
      </FinanceProvider>
      <ToastContainer />
    </ToastProvider>
  );
}
