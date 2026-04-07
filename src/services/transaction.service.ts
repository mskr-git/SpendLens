import prisma from '@/lib/prisma';
import type { CreateTransactionInput, UpdateTransactionInput } from '@/schemas/transaction.schema';
import type { TransactionFilters } from '@/types';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export class TransactionService {
  private static async getUserId() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error('Unauthorized');
    return session.user.id;
  }

  static async getAll(filters: TransactionFilters = {}) {
    const userId = await this.getUserId();
    const {
      search,
      type,
      categoryId,
      paymentMethod,
      dateFrom,
      dateTo,
      amountMin,
      amountMax,
      page = 1,
      pageSize = 15,
      sortBy = 'date',
      sortOrder = 'desc',
    } = filters;

    const where: Record<string, unknown> = { userId };

    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (type) where.type = type;
    if (categoryId) where.categoryId = categoryId;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) (where.date as Record<string, unknown>).gte = new Date(dateFrom);
      if (dateTo) (where.date as Record<string, unknown>).lte = new Date(dateTo + 'T23:59:59');
    }
    if (amountMin !== undefined || amountMax !== undefined) {
      where.amount = {};
      if (amountMin !== undefined) (where.amount as Record<string, unknown>).gte = amountMin;
      if (amountMax !== undefined) (where.amount as Record<string, unknown>).lte = amountMax;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.transaction.count({ where }),
    ]);

    return {
      transactions,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  static async getById(id: string) {
    const userId = await this.getUserId();
    return prisma.transaction.findUnique({
      where: { id },
      include: { category: true, bill: true },
    }).then(tx => tx?.userId === userId ? tx : null);
  }

  static async create(data: CreateTransactionInput) {
    const userId = await this.getUserId();
    return prisma.transaction.create({
      data: {
        ...data,
        userId,
        date: new Date(data.date),
      },
      include: { category: true },
    });
  }

  static async update(id: string, data: UpdateTransactionInput) {
    const userId = await this.getUserId();
    await prisma.transaction.findFirstOrThrow({ where: { id, userId } });
    return prisma.transaction.update({
      where: { id },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      },
      include: { category: true },
    });
  }

  static async delete(id: string) {
    const userId = await this.getUserId();
    await prisma.transaction.findFirstOrThrow({ where: { id, userId } });
    return prisma.transaction.delete({ where: { id } });
  }

  static async deleteMany(ids: string[]) {
    const userId = await this.getUserId();
    return prisma.transaction.deleteMany({ where: { id: { in: ids }, userId } });
  }

  static async getRecentTransactions(limit: number = 5) {
    const userId = await this.getUserId();
    return prisma.transaction.findMany({
      where: { userId },
      include: { category: true },
      orderBy: { date: 'desc' },
      take: limit,
    });
  }

  static async exportAll(filters: TransactionFilters = {}) {
    const userId = await this.getUserId();
    const { search, type, categoryId, paymentMethod, dateFrom, dateTo } = filters;
    const where: Record<string, unknown> = { userId };

    if (search) {
      where.OR = [
        { description: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (type) where.type = type;
    if (categoryId) where.categoryId = categoryId;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) (where.date as Record<string, unknown>).gte = new Date(dateFrom);
      if (dateTo) (where.date as Record<string, unknown>).lte = new Date(dateTo + 'T23:59:59');
    }

    return prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: 'desc' },
    });
  }
}
