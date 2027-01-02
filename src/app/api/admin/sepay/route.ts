import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [transactions, unpaidOrders, paidOrders] = await Promise.all([
      prisma.sepayTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.order.count({ where: { paymentStatus: { not: 'paid' } } }),
      prisma.order.count({ where: { paymentStatus: 'paid' } }),
    ]);

    const needsReviewCount = transactions.filter((t) =>
      ['wrong_amount', 'wrong_content', 'expired', 'unmatched'].includes(
        t.matchStatus
      )
    ).length;

    return NextResponse.json({
      summary: {
        unpaidOrders,
        paidOrders,
        totalTransactions: transactions.length,
        needsReviewCount,
      },
      transactions,
    });
  } catch (error) {
    console.error('GET /api/admin/sepay error:', error);
    return NextResponse.json(
      { error: 'Không thể tải lịch sử giao dịch SePay' },
      { status: 500 }
    );
  }
}
