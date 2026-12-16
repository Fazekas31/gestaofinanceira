import { Prisma, TransactionType } from '@prisma/client';

export interface TransactionCategoryRef {
  id: string;
  name: string;
}

export interface TransactionResponse {
  id: string;
  description: string;
  amount: number;
  date: Date;
  type: TransactionType;
  categoryId: string;
  category: TransactionCategoryRef;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export const TRANSACTION_WITH_CATEGORY_SELECT = {
  id: true,
  description: true,
  amount: true,
  date: true,
  type: true,
  categoryId: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

type TransactionWithCategory = Prisma.TransactionGetPayload<{
  select: typeof TRANSACTION_WITH_CATEGORY_SELECT;
}>;

export function toTransactionResponse(
  transaction: TransactionWithCategory,
): TransactionResponse {
  return {
    ...transaction,
    amount: Number(transaction.amount),
  };
}
