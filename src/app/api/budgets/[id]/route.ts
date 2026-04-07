import { NextRequest } from 'next/server';
import { BudgetService } from '@/services/budget.service';
import { updateBudgetSchema } from '@/schemas/budget.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = updateBudgetSchema.parse(body);
    const budget = await BudgetService.update(id, validated);
    return apiResponse(budget);
  } catch (error) {
    console.error('Error updating budget:', error);
    return apiError('Failed to update budget', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await BudgetService.delete(id);
    return apiResponse({ deleted: true });
  } catch (error) {
    console.error('Error deleting budget:', error);
    return apiError('Failed to delete budget', 500);
  }
}
