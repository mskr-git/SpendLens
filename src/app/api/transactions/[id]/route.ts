import { NextRequest } from 'next/server';
import { TransactionService } from '@/services/transaction.service';
import { updateTransactionSchema } from '@/schemas/transaction.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transaction = await TransactionService.getById(id);
    if (!transaction) return apiError('Transaction not found', 404);
    return apiResponse(transaction);
  } catch (error) {
    console.error('Error fetching transaction:', error);
    return apiError('Failed to fetch transaction', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = updateTransactionSchema.parse(body);
    const transaction = await TransactionService.update(id, validated);
    return apiResponse(transaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    return apiError('Failed to update transaction', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await TransactionService.delete(id);
    return apiResponse({ deleted: true });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return apiError('Failed to delete transaction', 500);
  }
}
