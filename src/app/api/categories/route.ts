import { NextRequest } from 'next/server';
import { CategoryService } from '@/services/category.service';
import { createCategorySchema } from '@/schemas/category.schema';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || undefined;
    const categories = await CategoryService.getAll(type);
    return apiResponse(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return apiError('Failed to fetch categories', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createCategorySchema.parse(body);
    const category = await CategoryService.create(validated);
    return apiResponse(category, 201);
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return apiError((error as unknown as { errors: { message: string }[] }).errors[0]?.message || 'Validation failed', 400);
    }
    console.error('Error creating category:', error);
    return apiError('Failed to create category', 500);
  }
}
