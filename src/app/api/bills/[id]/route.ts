import { NextRequest } from 'next/server';
import { BillService } from '@/services/bill.service';
import { updateBillSchema } from '@/schemas/bill.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const bill = await BillService.getById(id);
    if (!bill) return apiError('Bill not found', 404);
    return apiResponse(bill);
  } catch (error) {
    console.error('Error fetching bill:', error);
    return apiError('Failed to fetch bill', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = updateBillSchema.parse(body);
    const bill = await BillService.update(id, validated);
    return apiResponse(bill);
  } catch (error) {
    console.error('Error updating bill:', error);
    return apiError('Failed to update bill', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await BillService.delete(id);
    return apiResponse({ deleted: true });
  } catch (error) {
    console.error('Error deleting bill:', error);
    return apiError('Failed to delete bill', 500);
  }
}
