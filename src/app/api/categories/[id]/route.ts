import { NextRequest } from 'next/server';
import { CategoryService } from '@/services/category.service';
import { updateCategorySchema } from '@/schemas/category.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const category = await CategoryService.getById(id);
    if (!category) return apiError('Category not found', 404);
    return apiResponse(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    return apiError('Failed to fetch category', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = updateCategorySchema.parse(body);
    const category = await CategoryService.update(id, validated);
    return apiResponse(category);
  } catch (error) {
    console.error('Error updating category:', error);
    return apiError('Failed to update category', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await CategoryService.delete(id);
    return apiResponse({ deleted: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return apiError('Failed to delete category', 500);
  }
}
