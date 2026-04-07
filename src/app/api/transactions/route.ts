import { NextRequest } from 'next/server';
import { TransactionService } from '@/services/transaction.service';
import { createTransactionSchema } from '@/schemas/transaction.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filters = {
      search: searchParams.get('search') || undefined,
      type: (searchParams.get('type') as 'income' | 'expense') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      paymentMethod: searchParams.get('paymentMethod') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      amountMin: searchParams.get('amountMin') ? Number(searchParams.get('amountMin')) : undefined,
      amountMax: searchParams.get('amountMax') ? Number(searchParams.get('amountMax')) : undefined,
      page: Number(searchParams.get('page') || 1),
      pageSize: Number(searchParams.get('pageSize') || 15),
      sortBy: searchParams.get('sortBy') || 'date',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    const result = await TransactionService.getAll(filters);
    return Response.json({
      success: true,
      data: result.transactions,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return apiError('Failed to fetch transactions', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createTransactionSchema.parse(body);
    const transaction = await TransactionService.create(validated);
    return apiResponse(transaction, 201);
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return apiError('Validation failed', 400);
    }
    console.error('Error creating transaction:', error);
    return apiError('Failed to create transaction', 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { ids } = body as { ids: string[] };
    if (!ids || !Array.isArray(ids)) {
      return apiError('ids array is required', 400);
    }
    await TransactionService.deleteMany(ids);
    return apiResponse({ deleted: ids.length });
  } catch (error) {
    console.error('Error deleting transactions:', error);
    return apiError('Failed to delete transactions', 500);
  }
}
