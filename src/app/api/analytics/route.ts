import { NextRequest } from 'next/server';
import { AnalyticsService } from '@/services/analytics.service';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const metric = searchParams.get('metric') || 'dashboard';
    const dateFrom = searchParams.get('dateFrom') || undefined;
    const dateTo = searchParams.get('dateTo') || undefined;
    const months = Number(searchParams.get('months') || 6);

    switch (metric) {
      case 'dashboard': {
        const stats = await AnalyticsService.getDashboardStats();
        return apiResponse(stats);
      }
      case 'byCategory': {
        const type = searchParams.get('type') || 'expense';
        const data = await AnalyticsService.getSpendingByCategory(dateFrom, dateTo, type);
        return apiResponse(data);
      }
      case 'monthlyTrend': {
        const data = await AnalyticsService.getMonthlyTrend(months);
        return apiResponse(data);
      }
      case 'dailySpending': {
        const now = new Date();
        const month = Number(searchParams.get('month') || now.getMonth() + 1);
        const year = Number(searchParams.get('year') || now.getFullYear());
        const data = await AnalyticsService.getDailySpending(month, year);
        return apiResponse(data);
      }
      default:
        return apiError('Invalid metric', 400);
    }
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return apiError('Failed to fetch analytics', 500);
  }
}
