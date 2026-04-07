import prisma from '@/lib/prisma';
import type { CreateCategoryInput, UpdateCategoryInput } from '@/schemas/category.schema';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export class CategoryService {
  private static async getUserId() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new Error('Unauthorized');
    return session.user.id;
  }

  static async getAll(type?: string) {
    const userId = await this.getUserId();
    return prisma.category.findMany({
      where: type ? { userId, type } : { userId },
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { transactions: true, bills: true, budgets: true },
        },
      },
    });
  }

  static async getById(id: string) {
    const userId = await this.getUserId();
    return prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { transactions: true, bills: true, budgets: true },
        },
      },
    }).then(cat => cat?.userId === userId ? cat : null);
  }

  static async create(data: CreateCategoryInput) {
    const userId = await this.getUserId();
    return prisma.category.create({ data: { ...data, userId } });
  }

  static async update(id: string, data: UpdateCategoryInput) {
    const userId = await this.getUserId();
    await prisma.category.findFirstOrThrow({ where: { id, userId } });
    return prisma.category.update({ where: { id }, data });
  }

  static async delete(id: string) {
    const userId = await this.getUserId();
    await prisma.category.findFirstOrThrow({ where: { id, userId } });
    return prisma.category.delete({ where: { id } });
  }
}
