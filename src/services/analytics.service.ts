import prisma from '@/lib/prisma';
import type { DashboardStats, SpendingByCategory, MonthlyTrend } from '@/types';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export class AnalyticsService {
  private static async getUserId() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error('Unauthorized');
    return session.user.id;
  }

  static async getDashboardStats(): Promise<DashboardStats> {
    const userId = await this.getUserId();
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const [thisMonthExpense, thisMonthIncome, lastMonthExpense, lastMonthIncome, txCount, topCat] =
      await Promise.all([
        prisma.transaction.aggregate({
          where: { userId, type: 'expense', date: { gte: thisMonthStart, lte: thisMonthEnd } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { userId, type: 'income', date: { gte: thisMonthStart, lte: thisMonthEnd } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { userId, type: 'expense', date: { gte: lastMonthStart, lte: lastMonthEnd } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { userId, type: 'income', date: { gte: lastMonthStart, lte: lastMonthEnd } },
          _sum: { amount: true },
        }),
        prisma.transaction.count({
          where: { userId, date: { gte: thisMonthStart, lte: thisMonthEnd } },
        }),
        prisma.transaction.groupBy({
          by: ['categoryId'],
          where: { userId, type: 'expense', date: { gte: thisMonthStart, lte: thisMonthEnd } },
          _sum: { amount: true },
          orderBy: { _sum: { amount: 'desc' } },
          take: 1,
        }),
      ]);

    const totalExpense = thisMonthExpense._sum.amount ?? 0;
    const totalIncome = thisMonthIncome._sum.amount ?? 0;
    const lastExpense = lastMonthExpense._sum.amount ?? 0;
    const lastIncome = lastMonthIncome._sum.amount ?? 0;

    let topCategoryName = 'N/A';
    let topCategoryAmount = 0;
    if (topCat.length > 0) {
      const cat = await prisma.category.findUnique({
        where: { id: topCat[0].categoryId },
      });
      topCategoryName = cat?.name ?? 'Unknown';
      topCategoryAmount = topCat[0]._sum.amount ?? 0;
    }

    const expenseChange = lastExpense > 0 ? ((totalExpense - lastExpense) / lastExpense) * 100 : 0;
    const incomeChange = lastIncome > 0 ? ((totalIncome - lastIncome) / lastIncome) * 100 : 0;

    return {
      totalExpenseThisMonth: totalExpense,
      totalIncomeThisMonth: totalIncome,
      netBalance: totalIncome - totalExpense,
      transactionCount: txCount,
      expenseChange: Math.round(expenseChange),
      incomeChange: Math.round(incomeChange),
      topCategory: topCategoryName,
      topCategoryAmount,
    };
  }

  static async getSpendingByCategory(
    dateFrom?: string,
    dateTo?: string,
    type: string = 'expense'
  ): Promise<SpendingByCategory[]> {
    const userId = await this.getUserId();
    const where: Record<string, unknown> = { userId, type };

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) (where.date as Record<string, unknown>).gte = new Date(dateFrom);
      if (dateTo) (where.date as Record<string, unknown>).lte = new Date(dateTo + 'T23:59:59');
    } else {
      const now = new Date();
      where.date = { gte: startOfMonth(now), lte: endOfMonth(now) };
    }

    const result = await prisma.transaction.groupBy({
      by: ['categoryId'],
      where,
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { _sum: { amount: 'desc' } },
    });

    const totalAmount = result.reduce((sum, r) => sum + (r._sum.amount ?? 0), 0);

    const categories = await prisma.category.findMany({
      where: { userId, id: { in: result.map(r => r.categoryId) } },
    });
    const catMap = new Map(categories.map(c => [c.id, c]));

    return result.map(r => {
      const cat = catMap.get(r.categoryId);
      return {
        categoryId: r.categoryId,
        categoryName: cat?.name ?? 'Unknown',
        categoryColor: cat?.color ?? '#6366f1',
        categoryIcon: cat?.icon ?? 'circle',
        total: r._sum.amount ?? 0,
        count: r._count.id,
        percentage: totalAmount > 0 ? Math.round(((r._sum.amount ?? 0) / totalAmount) * 100) : 0,
      };
    });
  }

  static async getMonthlyTrend(months: number = 6): Promise<MonthlyTrend[]> {
    const userId = await this.getUserId();
    const now = new Date();
    const trends: MonthlyTrend[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const date = subMonths(now, i);
      const start = startOfMonth(date);
      const end = endOfMonth(date);

      const [expense, income] = await Promise.all([
        prisma.transaction.aggregate({
          where: { userId, type: 'expense', date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { userId, type: 'income', date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
      ]);

      const exp = expense._sum.amount ?? 0;
      const inc = income._sum.amount ?? 0;

      trends.push({
        month: format(date, 'MMM'),
        year: date.getFullYear(),
        monthNum: date.getMonth() + 1,
        income: inc,
        expense: exp,
        net: inc - exp,
      });
    }

    return trends;
  }

  static async getDailySpending(month: number, year: number) {
    const userId = await this.getUserId();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        type: 'expense',
        date: { gte: start, lte: end },
      },
      select: { date: true, amount: true },
      orderBy: { date: 'asc' },
    });

    const dailyMap = new Map<string, number>();
    transactions.forEach(t => {
      const key = format(t.date, 'yyyy-MM-dd');
      dailyMap.set(key, (dailyMap.get(key) ?? 0) + t.amount);
    });

    return Array.from(dailyMap.entries()).map(([date, amount]) => ({ date, amount }));
  }
}
