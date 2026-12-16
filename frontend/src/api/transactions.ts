import { api } from '../lib/api';
import type { ApiResponse, PaginatedResponse } from '../types/api';
import type {
  CreateTransactionPayload,
  ListTransactionsFilters,
  Transaction,
  UpdateTransactionPayload,
} from '../types/transaction';

export async function listTransactions(
  filters: ListTransactionsFilters,
): Promise<PaginatedResponse<Transaction>> {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== undefined && value !== '',
    ),
  );
  const response = await api.get<PaginatedResponse<Transaction>>(
    '/transactions',
    { params },
  );
  return response.data;
}

export async function createTransaction(
  payload: CreateTransactionPayload,
): Promise<Transaction> {
  const response = await api.post<ApiResponse<Transaction>>(
    '/transactions',
    payload,
  );
  return response.data.data;
}

export async function updateTransaction(
  id: string,
  payload: UpdateTransactionPayload,
): Promise<Transaction> {
  const response = await api.patch<ApiResponse<Transaction>>(
    `/transactions/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteTransaction(id: string): Promise<Transaction> {
  const response = await api.delete<ApiResponse<Transaction>>(
    `/transactions/${id}`,
  );
  return response.data.data;
}
