import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../api/transactions';
import { useToast } from '../contexts/ToastContext';
import { extractApiErrorMessage } from '../lib/api';
import { sanitizePeriodFilters } from '../lib/formatters';
import type {
  CreateTransactionPayload,
  ListTransactionsFilters,
  UpdateTransactionPayload,
} from '../types/transaction';

export const TRANSACTIONS_QUERY_KEY = ['transactions'] as const;

export function useTransactions(filters: ListTransactionsFilters) {
  const period = sanitizePeriodFilters(filters.startDate, filters.endDate);
  const sanitizedFilters: ListTransactionsFilters = {
    page: filters.page,
    limit: filters.limit,
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...period,
  };

  return useQuery({
    queryKey: [...TRANSACTIONS_QUERY_KEY, sanitizedFilters],
    queryFn: () => listTransactions(sanitizedFilters),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: CreateTransactionPayload) =>
      createTransaction(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      showToast('Transação criada com sucesso.');
    },
    onError: (err) => {
      showToast(
        extractApiErrorMessage(err, 'Erro ao criar transação.'),
        'error',
      );
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateTransactionPayload;
    }) => updateTransaction(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      showToast('Transação atualizada com sucesso.');
    },
    onError: (err) => {
      showToast(
        extractApiErrorMessage(err, 'Erro ao atualizar transação.'),
        'error',
      );
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TRANSACTIONS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      showToast('Transação excluída com sucesso.');
    },
    onError: (err) => {
      showToast(
        extractApiErrorMessage(err, 'Erro ao excluir transação.'),
        'error',
      );
    },
  });
}
