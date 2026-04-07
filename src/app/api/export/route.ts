import { NextRequest } from 'next/server';
import { TransactionService } from '@/services/transaction.service';
import { apiError } from '@/lib/utils';
import { format as formatDate } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transactions = await TransactionService.exportAll({
      type: (searchParams.get('type') as 'income' | 'expense') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    });

    const csvHeader = 'Date,Description,Type,Category,Amount,Payment Method,Notes\n';
    const csvRows = transactions
      .map(t => {
        const date = formatDate(new Date(t.date), 'yyyy-MM-dd');
        const desc = `"${t.description.replace(/"/g, '""')}"`;
        const category = `"${t.category.name}"`;
        const notes = t.notes ? `"${t.notes.replace(/"/g, '""')}"` : '';
        return `${date},${desc},${t.type},${category},${t.amount},${t.paymentMethod},${notes}`;
      })
      .join('\n');

    const csv = csvHeader + csvRows;

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="spendlens-export-${formatDate(new Date(), 'yyyy-MM-dd')}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting:', error);
    return apiError('Failed to export', 500);
  }
}
