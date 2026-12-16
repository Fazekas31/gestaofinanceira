import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CategoriesService } from '../categories/categories.service';
import { PaginatedResponse } from '../common/types/api-response';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { ListTransactionsQueryDto } from './dto/list-transactions-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import {
  toTransactionResponse,
  TRANSACTION_WITH_CATEGORY_SELECT,
  TransactionResponse,
} from './types/transaction-response';
import { buildDateFilter, parseStartDate } from './utils/period';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(
    userId: string,
    dto: CreateTransactionDto,
  ): Promise<TransactionResponse> {
    await this.categoriesService.findOne(userId, dto.categoryId);

    const created = await this.prisma.transaction.create({
      data: {
        description: dto.description,
        amount: dto.amount,
        date: parseStartDate(dto.date),
        type: dto.type,
        categoryId: dto.categoryId,
        userId,
      },
      select: TRANSACTION_WITH_CATEGORY_SELECT,
    });

    return toTransactionResponse(created);
  }

  async findAll(
    userId: string,
    query: ListTransactionsQueryDto,
  ): Promise<PaginatedResponse<TransactionResponse>> {
    const { page, limit, type, categoryId, startDate, endDate } = query;
    const dateFilter = buildDateFilter(startDate, endDate);

    const where: Prisma.TransactionWhereInput = {
      userId,
      ...(type ? { type } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(dateFilter ? { date: dateFilter } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        select: TRANSACTION_WITH_CATEGORY_SELECT,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      data: items.map(toTransactionResponse),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async findOne(userId: string, id: string): Promise<TransactionResponse> {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      select: TRANSACTION_WITH_CATEGORY_SELECT,
    });

    if (!transaction) {
      throw new NotFoundException('Transação não encontrada.');
    }

    return toTransactionResponse(transaction);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTransactionDto,
  ): Promise<TransactionResponse> {
    await this.findOne(userId, id);

    if (dto.categoryId) {
      await this.categoriesService.findOne(userId, dto.categoryId);
    }

    const updated = await this.prisma.transaction.update({
      where: { id },
      data: {
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.date !== undefined ? { date: parseStartDate(dto.date) } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
      },
      select: TRANSACTION_WITH_CATEGORY_SELECT,
    });

    return toTransactionResponse(updated);
  }

  async remove(userId: string, id: string): Promise<TransactionResponse> {
    const existing = await this.findOne(userId, id);
    await this.prisma.transaction.delete({ where: { id } });
    return existing;
  }
}
