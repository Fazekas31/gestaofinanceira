import { Plus } from 'lucide-react';
import { useState } from 'react';
import { SummaryCards } from '../components/SummaryCards';
import { TopExpensesCard } from '../components/TopExpensesCard';
import { TransactionFormModal } from '../components/TransactionFormModal';
import { useCategories } from '../hooks/useCategories';
import { useDashboard } from '../hooks/useDashboard';
import { useCreateTransaction } from '../hooks/useTransactions';
import type { DashboardFilters } from '../types/dashboard';
import type { CreateTransactionPayload } from '../types/transaction';

export function DashboardPage() {
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: summary, isLoading, isError } = useDashboard(filters);
  const { data: categories = [] } = useCategories();
  const createTransaction = useCreateTransaction();

  const handleCreate = async (payload: CreateTransactionPayload) => {
    try {
      await createTransaction.mutateAsync(payload);
      setIsModalOpen(false);
    } catch {
      // Error toast already displayed by mutation hook
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Visão consolidada do saldo, entradas, saídas e maiores despesas.
          </p>
        </div>
        <button
          type="button"
          data-tour="dashboard-new-tx"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nova transação</span>
        </button>
      </div>

      <div
        data-tour="dashboard-period"
        className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3"
      >
        <div>
          <label
            htmlFor="dashboard-start-date"
            className="block text-xs font-medium text-slate-600"
          >
            Data inicial
          </label>
          <input
            id="dashboard-start-date"
            type="date"
            value={filters.startDate ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                startDate: e.target.value || undefined,
              }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="dashboard-end-date"
            className="block text-xs font-medium text-slate-600"
          >
            Data final
          </label>
          <input
            id="dashboard-end-date"
            type="date"
            value={filters.endDate ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                endDate: e.target.value || undefined,
              }))
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setFilters({})}
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Todo o período
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Carregando indicadores...
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Não foi possível carregar os indicadores do dashboard.
        </div>
      )}

      {summary && (
        <>
          <SummaryCards summary={summary} />
          <TopExpensesCard
            categories={summary.topExpenseCategories}
            totalExpense={summary.totalExpense}
          />
        </>
      )}

      <TransactionFormModal
        isOpen={isModalOpen}
        editingTransaction={null}
        categories={categories}
        isSubmitting={createTransaction.isPending}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
