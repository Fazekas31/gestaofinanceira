import { Injectable } from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import {
  DashboardSummary,
  TopExpenseCategory,
} from './types/dashboard-summary';
import { buildDateFilter } from './utils/period';

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(
    userId: string,
    query: DashboardQueryDto,
  ): Promise<DashboardSummary> {
    const dateFilter = buildDateFilter(query.startDate, query.endDate);
    const baseWhere: Prisma.TransactionWhereInput = {
      userId,
      ...(dateFilter ? { date: dateFilter } : {}),
    };

    const [incomeAgg, expenseAgg, groupedExpenses] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { ...baseWhere, type: TransactionType.INCOME },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { ...baseWhere, type: TransactionType.EXPENSE },
        _sum: { amount: true },
      }),
      this.prisma.transaction.groupBy({
        by: ['categoryId'],
        where: { ...baseWhere, type: TransactionType.EXPENSE },
        _sum: { amount: true },
        orderBy: { _sum: { amount: 'desc' } },
        take: 3,
      }),
    ]);

    const totalIncome = roundCurrency(Number(incomeAgg._sum.amount ?? 0));
    const totalExpense = roundCurrency(Number(expenseAgg._sum.amount ?? 0));
    const balance = roundCurrency(totalIncome - totalExpense);

    const topCategoryIds = groupedExpenses.map((row) => row.categoryId);
    const categories =
      topCategoryIds.length > 0
        ? await this.prisma.category.findMany({
            where: { id: { in: topCategoryIds }, userId },
            select: { id: true, name: true },
          })
        : [];

    const categoryNames = new Map(categories.map((cat) => [cat.id, cat.name]));

    const topExpenseCategories: TopExpenseCategory[] = groupedExpenses.map(
      (row) => ({
        categoryId: row.categoryId,
        categoryName: categoryNames.get(row.categoryId) ?? 'Categoria',
        total: roundCurrency(Number(row._sum.amount ?? 0)),
      }),
    );

    return {
      balance,
      totalIncome,
      totalExpense,
      topExpenseCategories,
    };
  }
}
