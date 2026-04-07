import { NextRequest } from 'next/server';
import { BudgetService } from '@/services/budget.service';
import { createBudgetSchema } from '@/schemas/budget.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const now = new Date();
    const month = Number(searchParams.get('month') || now.getMonth() + 1);
    const year = Number(searchParams.get('year') || now.getFullYear());
    const budgets = await BudgetService.getAll(month, year);
    return apiResponse(budgets);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return apiError('Failed to fetch budgets', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createBudgetSchema.parse(body);
    const budget = await BudgetService.create(validated);
    return apiResponse(budget, 201);
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return apiError('Validation failed', 400);
    }
    console.error('Error creating budget:', error);
    return apiError('Failed to create budget', 500);
  }
}
