import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId')?.trim();
    if (!orderId) {
      return NextResponse.json({ error: 'Thiếu orderId' }, { status: 400 });
    }

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id: orderId }, { paymentCode: orderId }],
      },
      select: {
        id: true,
        userId: true,
        total: true,
        status: true,
        paymentStatus: true,
        paymentCode: true,
        paidAt: true,
        expiresAt: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: 'Không tìm thấy đơn' }, { status: 404 });
    }

    const isPrivileged =
      currentUser.role === 'admin' || currentUser.role === 'staff';
    if (!isPrivileged && order.userId !== currentUser.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const expired =
      order.paymentStatus !== 'paid' &&
      order.expiresAt !== null &&
      order.expiresAt.getTime() < Date.now();

    return NextResponse.json({
      orderId: order.id,
      paymentCode: order.paymentCode || order.id,
      total: order.total,
      status: order.status,
      paymentStatus: expired ? 'expired' : order.paymentStatus,
      paidAt: order.paidAt,
      expiresAt: order.expiresAt,
    });
  } catch (error) {
    console.error('GET /api/payments/status error:', error);
    return NextResponse.json(
      { error: 'Không thể kiểm tra trạng thái thanh toán' },
      { status: 500 }
    );
  }
}
