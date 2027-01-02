import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

const MIN_TOPUP = 10000;
const MAX_TOPUP = 50000000;
const TOPUP_EXPIRE_MINUTES = 30;

function generateTopupCode(): string {
  const num = crypto.randomInt(100000000, 999999999);
  return `TOPUP${num}`;
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Vui lòng đăng nhập để tạo mã nạp tiền.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const amount = Math.round(Number(body?.amount));

    if (!Number.isFinite(amount) || amount < MIN_TOPUP || amount > MAX_TOPUP) {
      return NextResponse.json(
        {
          error: `Số tiền nạp phải từ ${MIN_TOPUP.toLocaleString('vi-VN')}đ đến ${MAX_TOPUP.toLocaleString('vi-VN')}đ.`,
        },
        { status: 400 }
      );
    }

    let paymentCode = generateTopupCode();
    const exists = await prisma.order.findUnique({ where: { id: paymentCode } });
    if (exists) {
      paymentCode = generateTopupCode();
    }

    const expiresAt = new Date(Date.now() + TOPUP_EXPIRE_MINUTES * 60 * 1000);

    const created = await prisma.order.create({
      data: {
        id: paymentCode,
        paymentCode,
        userId: currentUser.id,
        customerName: currentUser.displayName,
        contact: currentUser.contact || currentUser.username,
        robloxUsername: currentUser.username,
        note: `Nạp số dư ví qua VietQR SePay (${amount.toLocaleString('vi-VN')}đ)`,
        paymentMethod: 'vietqr',
        subtotal: amount,
        total: amount,
        status: 'pending',
        paymentStatus: 'unpaid',
        expiresAt,
      },
    });

    return NextResponse.json(
      {
        orderId: created.id,
        paymentCode: created.paymentCode,
        amount: created.total,
        expiresAt: created.expiresAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/payments/topup error:', error);
    return NextResponse.json(
      { error: 'Không thể tạo yêu cầu nạp tiền lúc này.' },
      { status: 500 }
    );
  }
}
