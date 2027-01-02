import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeOrder } from '@/lib/serializers';
import { getCurrentUser } from '@/lib/auth';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập để xem đơn hàng.' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json(
        { error: 'Không tìm thấy đơn hàng' },
        { status: 404 }
      );
    }

    const isPrivileged =
      currentUser.role === 'admin' || currentUser.role === 'staff';
    if (!isPrivileged && order.userId !== currentUser.id) {
      return NextResponse.json(
        { error: 'Bạn không có quyền xem đơn hàng này.' },
        { status: 403 }
      );
    }

    return NextResponse.json(serializeOrder(order));
  } catch (error) {
    console.error('GET /api/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi tải đơn hàng' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin' && currentUser.role !== 'staff') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const allowed = ['pending', 'processing', 'completed', 'cancelled'];
    if (!body?.status || !allowed.includes(body.status)) {
      return NextResponse.json(
        { error: 'Trạng thái không hợp lệ' },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Không tìm thấy đơn hàng' },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (
        id.startsWith('TOPUP-') &&
        body.status === 'completed' &&
        existing.userId
      ) {
        if (currentUser.role !== 'admin') {
          throw new Error('ONLY_ADMIN_TOPUP');
        }
        const claim = await tx.order.updateMany({
          where: { id, status: { not: 'completed' } },
          data: { status: 'completed' },
        });
        if (claim.count > 0) {
          await tx.user.update({
            where: { id: existing.userId },
            data: { balance: { increment: existing.total } },
          });
        }
        return tx.order.findUniqueOrThrow({
          where: { id },
          include: { items: true },
        });
      }

      return tx.order.update({
        where: { id },
        data: { status: body.status },
        include: { items: true },
      });
    });

    return NextResponse.json(serializeOrder(updated));
  } catch (error) {
    if (error instanceof Error && error.message === 'ONLY_ADMIN_TOPUP') {
      return NextResponse.json(
        { error: 'Chỉ Admin mới có quyền duyệt đơn nạp tiền.' },
        { status: 403 }
      );
    }
    console.error('PATCH /api/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'Không thể cập nhật đơn hàng' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    await prisma.order.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error('DELETE /api/orders/[id] error:', error);
    return NextResponse.json(
      { error: 'Không thể xóa đơn hàng' },
      { status: 500 }
    );
  }
}
