import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeOrder } from '@/lib/serializers';
import { COUPONS } from '@/data/products';
import { notifyNewOrderDiscord } from '@/lib/notify';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim().toLowerCase();

    if (!currentUser) {
      if (!q) {
        return NextResponse.json([]);
      }
      const exactOrder = await prisma.order.findMany({
        where: { id: { equals: q, mode: 'insensitive' } },
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      });
      return NextResponse.json(exactOrder.map(serializeOrder));
    }

    const isPrivileged =
      currentUser.role === 'admin' || currentUser.role === 'staff';

    const rows = await prisma.order.findMany({
      where: isPrivileged ? undefined : { userId: currentUser.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    const filtered = q
      ? rows.filter(
          (o) =>
            o.id.toLowerCase().includes(q) ||
            o.contact.toLowerCase().includes(q) ||
            o.robloxUsername.toLowerCase().includes(q) ||
            o.customerName.toLowerCase().includes(q)
        )
      : rows;

    return NextResponse.json(filtered.map(serializeOrder));
  } catch (error) {
    console.error('GET /api/orders error:', error);
    return NextResponse.json(
      { error: 'Không thể tải danh sách đơn hàng' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const items = Array.isArray(body?.items) ? body.items : [];

    if (
      !body?.customerName?.trim() ||
      !body?.contact?.trim() ||
      !body?.robloxUsername?.trim() ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: 'Thông tin đơn hàng hoặc danh sách sản phẩm không hợp lệ' },
        { status: 400 }
      );
    }

    // Tính lại giá từ database để đảm bảo an toàn, không tin giá client gửi lên
    const productIds = items
      .map((i: { productId?: string }) => i.productId)
      .filter((id: unknown): id is string => typeof id === 'string');

    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const orderItemsData: {
      productId: string | null;
      productName: string;
      game: string;
      price: number;
      quantity: number;
      category: string;
      emoji: string;
      note: string | null;
    }[] = [];

    let subtotal = 0;

    for (const rawItem of items) {
      const qty = Math.max(1, Math.round(Number(rawItem.quantity || 1)));
      const dbProduct = rawItem.productId
        ? productMap.get(rawItem.productId)
        : undefined;

      if (!dbProduct) {
        return NextResponse.json(
          { error: `Sản phẩm không tồn tại: ${rawItem.productName || rawItem.productId}` },
          { status: 400 }
        );
      }

      if (dbProduct.stock < qty) {
        return NextResponse.json(
          {
            error:
              dbProduct.stock <= 0
                ? `"${dbProduct.name}" hiện đã hết hàng.`
                : `"${dbProduct.name}" chỉ còn ${dbProduct.stock} sản phẩm trong kho.`,
          },
          { status: 400 }
        );
      }

      subtotal += dbProduct.price * qty;
      orderItemsData.push({
        productId: dbProduct.id,
        productName: dbProduct.name,
        game: dbProduct.game,
        price: dbProduct.price,
        quantity: qty,
        category: dbProduct.category,
        emoji: dbProduct.emoji,
        note: rawItem.note ? String(rawItem.note).trim() : null,
      });
    }

    // Tính mã giảm giá phía server
    let discountAmount = 0;
    let couponCode: string | null = null;
    if (body.couponCode) {
      const code = String(body.couponCode).trim().toUpperCase();
      const found = COUPONS.find((c) => c.code === code);
      if (found && subtotal >= found.minOrder) {
        couponCode = found.code;
        discountAmount =
          found.type === 'percent'
            ? Math.round((subtotal * found.value) / 100)
            : Math.min(found.value, subtotal);
      }
    }

    const total = Math.max(0, subtotal - discountAmount);
    const currentUser = await getCurrentUser();
    const orderId =
      body.id && typeof body.id === 'string' &&
      (body.id.startsWith('BX-') || body.id.startsWith('TOPUP-'))
        ? body.id
        : `BX-${Math.floor(100000 + Math.random() * 900000)}`;

    const isTopup = orderId.startsWith('TOPUP-');

    if (!isTopup) {
      if (!currentUser) {
        return NextResponse.json(
          { error: 'Vui lòng đăng nhập để thanh toán bằng số dư ví.' },
          { status: 401 }
        );
      }
      if (currentUser.balance < total) {
        return NextResponse.json(
          {
            error: `Số dư ví không đủ (hiện có ${currentUser.balance.toLocaleString('vi-VN')} đ). Vui lòng nạp thêm tiền tại mục Nạp thẻ.`,
          },
          { status: 400 }
        );
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      if (!isTopup && currentUser) {
        const balanceBefore = currentUser.balance;
        const balanceAfter = balanceBefore - total;
        await tx.user.update({
          where: { id: currentUser.id },
          data: { balance: { decrement: total } },
        });
        await tx.transactionLog.create({
          data: {
            userId: currentUser.id,
            orderId,
            type: 'ORDER_PAYMENT',
            amount: -total,
            balanceBefore,
            balanceAfter,
            description: `Thanh toán đơn hàng ${orderId}`,
          },
        });
      }

      const order = await tx.order.create({
        data: {
          id: orderId,
          userId: currentUser?.id ?? null,
          customerName: String(body.customerName).trim(),
          contact: String(body.contact).trim(),
          robloxUsername: String(body.robloxUsername).trim(),
          note: body.note ? String(body.note).trim() : null,
          paymentMethod: isTopup ? body.paymentMethod || 'card' : 'wallet',
          couponCode,
          discountAmount,
          subtotal,
          total,
          status: 'pending',
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      for (const item of orderItemsData) {
        if (!item.productId) continue;
        const p = productMap.get(item.productId);
        if (!p) continue;
        await tx.product.update({
          where: { id: item.productId },
          data: {
            soldCount: { increment: item.quantity },
            stock: Math.max(0, p.stock - item.quantity),
          },
        });
      }

      return order;
    });

    const serialized = serializeOrder(created);
    void notifyNewOrderDiscord(serialized);

    return NextResponse.json(serialized, { status: 201 });
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return NextResponse.json(
      { error: 'Không thể tạo đơn hàng' },
      { status: 500 }
    );
  }
}
