import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Pagination } from '../components/Pagination';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionFormModal } from '../components/TransactionFormModal';
import { TransactionTable } from '../components/TransactionTable';
import { useCategories } from '../hooks/useCategories';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useTransactions,
  useUpdateTransaction,
} from '../hooks/useTransactions';
import type {
  CreateTransactionPayload,
  ListTransactionsFilters,
  Transaction,
} from '../types/transaction';

const INITIAL_FILTERS: ListTransactionsFilters = {
  page: 1,
  limit: 10,
};

export function TransactionsPage() {
  const [filters, setFilters] =
    useState<ListTransactionsFilters>(INITIAL_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const { data: categories = [] } = useCategories();
  const { data: response, isLoading, isError } = useTransactions(filters);
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  const deleteMutation = useDeleteTransaction();

  const handleFilterChange = (next: Partial<ListTransactionsFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const openCreateModal = () => {
    setEditingTx(null);
    setIsModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const handleSave = async (payload: CreateTransactionPayload) => {
    try {
      if (editingTx) {
        await updateMutation.mutateAsync({ id: editingTx.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setIsModalOpen(false);
    } catch {
      // Error toast already displayed by mutation hook
    }
  };

  const handleDelete = async (tx: Transaction) => {
    if (!window.confirm(`Deseja excluir a transação "${tx.description}"?`)) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(tx.id);
    } catch {
      // Error toast already displayed by mutation hook
    }
  };

  const transactions = response?.data ?? [];
  const meta = response?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Transações</h1>
          <p className="text-sm text-slate-600">
            Acompanhe entradas, saídas, filtros por período e paginação.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          <span>Nova transação</span>
        </button>
      </div>

      <TransactionFilters
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {isLoading && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Carregando transações...
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Não foi possível carregar as transações.
        </div>
      )}

      {!isLoading && !isError && transactions.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          Nenhuma transação encontrada para os filtros selecionados.
        </div>
      )}

      {!isLoading && !isError && transactions.length > 0 && (
        <TransactionTable
          transactions={transactions}
          isDeleting={deleteMutation.isPending}
          onEdit={openEditModal}
          onDelete={(tx) => void handleDelete(tx)}
        />
      )}

      {!isLoading && !isError && meta && (transactions.length > 0 || meta.page > 1) && (
        <Pagination
          meta={meta}
          onPageChange={(page) => handleFilterChange({ page })}
        />
      )}

      <TransactionFormModal
        isOpen={isModalOpen}
        editingTransaction={editingTx}
        categories={categories}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
      />
    </div>
  );
}
