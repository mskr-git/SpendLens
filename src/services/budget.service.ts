import prisma from '@/lib/prisma';
import type { CreateBudgetInput, UpdateBudgetInput } from '@/schemas/budget.schema';
import type { BudgetWithSpending } from '@/types';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export class BudgetService {
  private static async getUserId() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error('Unauthorized');
    return session.user.id;
  }

  static async getAll(month: number, year: number): Promise<BudgetWithSpending[]> {
    const userId = await this.getUserId();
    const budgets = await prisma.budget.findMany({
      where: { userId, month, year },
      include: { category: true },
      orderBy: { category: { name: 'asc' } },
    });

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const spending = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where: {
        userId,
        type: 'expense',
        date: { gte: startDate, lte: endDate },
        categoryId: { in: budgets.map(b => b.categoryId) },
      },
      _sum: { amount: true },
    });

    const spendingMap = new Map(
      spending.map(s => [s.categoryId, s._sum.amount ?? 0])
    );

    return budgets.map(budget => {
      const spent = spendingMap.get(budget.categoryId) ?? 0;
      return {
        ...budget,
        spent,
        percentage: budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0,
      };
    });
  }

  static async getById(id: string) {
    const userId = await this.getUserId();
    return prisma.budget.findUnique({
      where: { id },
      include: { category: true },
    }).then(budget => budget?.userId === userId ? budget : null);
  }

  static async create(data: CreateBudgetInput) {
    const userId = await this.getUserId();
    return prisma.budget.create({
      data: { ...data, userId },
      include: { category: true },
    });
  }

  static async update(id: string, data: UpdateBudgetInput) {
    const userId = await this.getUserId();
    await prisma.budget.findFirstOrThrow({ where: { id, userId } });
    return prisma.budget.update({
      where: { id },
      data,
      include: { category: true },
    });
  }

  static async delete(id: string) {
    const userId = await this.getUserId();
    await prisma.budget.findFirstOrThrow({ where: { id, userId } });
    return prisma.budget.delete({ where: { id } });
  }
}
