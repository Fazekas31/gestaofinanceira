export type TransactionType = 'INCOME' | 'EXPENSE';

export interface TransactionCategoryRef {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: TransactionType;
  categoryId: string;
  category: TransactionCategoryRef;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionPayload {
  description: string;
  amount: number;
  categoryId: string;
  date: string;
  type: TransactionType;
}

export type UpdateTransactionPayload = Partial<CreateTransactionPayload>;

export interface ListTransactionsFilters {
  page: number;
  limit: number;
  type?: TransactionType;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
}
