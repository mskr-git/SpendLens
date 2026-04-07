import { NextRequest } from 'next/server';
import { BillService } from '@/services/bill.service';
import { createBillSchema } from '@/schemas/bill.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active');
    const bills = await BillService.getAll(
      activeOnly !== null ? activeOnly === 'true' : undefined
    );
    return apiResponse(bills);
  } catch (error) {
    console.error('Error fetching bills:', error);
    return apiError('Failed to fetch bills', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createBillSchema.parse(body);
    const bill = await BillService.create(validated);
    return apiResponse(bill, 201);
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return apiError('Validation failed', 400);
    }
    console.error('Error creating bill:', error);
    return apiError('Failed to create bill', 500);
  }
}
