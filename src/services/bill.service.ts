import prisma from '@/lib/prisma';
import type { CreateBillInput, UpdateBillInput } from '@/schemas/bill.schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export class BillService {
  private static async getUserId() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error('Unauthorized');
    return session.user.id;
  }

  static async getAll(activeOnly?: boolean) {
    const userId = await this.getUserId();
    return prisma.bill.findMany({
      where: activeOnly !== undefined ? { userId, isActive: activeOnly } : { userId },
      include: { category: true },
      orderBy: { nextDueDate: 'asc' },
    });
  }

  static async getById(id: string) {
    const userId = await this.getUserId();
    return prisma.bill.findUnique({
      where: { id },
      include: { category: true, transactions: { take: 5, orderBy: { date: 'desc' } } },
    }).then(bill => bill?.userId === userId ? bill : null);
  }

  static async create(data: CreateBillInput) {
    const userId = await this.getUserId();
    return prisma.bill.create({
      data: {
        ...data,
        userId,
        nextDueDate: new Date(data.nextDueDate),
      },
      include: { category: true },
    });
  }

  static async update(id: string, data: UpdateBillInput) {
    const userId = await this.getUserId();
    await prisma.bill.findFirstOrThrow({ where: { id, userId } });
    return prisma.bill.update({
      where: { id },
      data: {
        ...data,
        nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : undefined,
      },
      include: { category: true },
    });
  }

  static async delete(id: string) {
    const userId = await this.getUserId();
    await prisma.bill.findFirstOrThrow({ where: { id, userId } });
    return prisma.bill.delete({ where: { id } });
  }

  static async getUpcoming(limit: number = 3) {
    const userId = await this.getUserId();
    return prisma.bill.findMany({
      where: { userId, isActive: true },
      include: { category: true },
      orderBy: { nextDueDate: 'asc' },
      take: limit,
    });
  }
}
