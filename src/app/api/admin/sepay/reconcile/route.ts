import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

function makeManualSepayId(bankReference: string): number {
  const hash = crypto
    .createHash('sha256')
    .update(bankReference.trim().toUpperCase())
    .digest()
    .readUInt32BE(0);
  // Dùng số âm để không bao giờ trùng với ID dương từ SePay webhook
  return -Math.max(1, hash & 0x7fffffff);
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Chỉ Admin mới có quyền đối soát và cộng tiền thủ công.' },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const username = String(body?.username || '').trim();
    const bankReference = String(body?.bankReference || '').trim().toUpperCase();
    const orderId = body?.orderId ? String(body.orderId).trim() : null;
    const extraNote = body?.note ? String(body.note).trim() : '';
    const amount = Math.round(Number(body?.amount));

    if (!username || !bankReference) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ Tên tài khoản và Mã tham chiếu ngân hàng.' },
        { status: 400 }
      );
    }
    if (!Number.isFinite(amount) || amount < 1000 || amount > 50000000) {
      return NextResponse.json(
        { error: 'Số tiền không hợp lệ (từ 1.000đ đến 50.000.000đ).' },
        { status: 400 }
      );
    }

    const manualSepayId = makeManualSepayId(bankReference);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Chống cộng trùng theo mã tham chiếu ngân hàng
      const existingByRef = await tx.sepayTransaction.findFirst({
        where: {
          OR: [
            { referenceCode: bankReference },
            { sepayId: manualSepayId },
          ],
        },
      });
      if (existingByRef) {
        throw new Error('DUPLICATE_REFERENCE');
      }

      // 2. Tìm đúng tài khoản người dùng
      const user = await tx.user.findFirst({
        where: { username: { equals: username, mode: 'insensitive' } },
      });
      if (!user) {
        throw new Error('USER_NOT_FOUND');
      }

      // 3. Nếu có mã đơn, kiểm tra chưa được thanh toán rồi đánh dấu đã thanh toán
      if (orderId) {
        const claim = await tx.order.updateMany({
          where: { id: orderId, paymentStatus: { not: 'paid' } },
          data: {
            paymentStatus: 'paid',
            paidAt: new Date(),
            status: 'completed',
          },
        });
        if (claim.count === 0) {
          throw new Error('ORDER_ALREADY_PAID_OR_MISSING');
        }
      }

      // 4. Ghi lịch sử đối soát vào SepayTransaction (audit trail)
      const noteText = `[MANUAL by ${currentUser.username}] Mã GD NH: ${bankReference}${
        extraNote ? ` | ${extraNote}` : ''
      }`;
      const txLog = await tx.sepayTransaction.create({
        data: {
          sepayId: manualSepayId,
          gateway: 'VietinBank (Manual)',
          transactionDate: new Date().toISOString(),
          accountNumber: process.env.SEPAY_BANK_ACCOUNT || null,
          transferType: 'in',
          transferAmount: amount,
          code: orderId || `MANUAL-${bankReference}`,
          content: noteText,
          referenceCode: bankReference,
          orderId: orderId || null,
          matchStatus: 'matched',
          note: noteText,
          rawPayload: JSON.stringify({
            type: 'manual_reconcile',
            adminId: currentUser.id,
            adminUsername: currentUser.username,
            targetUsername: user.username,
            bankReference,
            amount,
            orderId,
            note: extraNote,
            at: new Date().toISOString(),
          }),
        },
      });

      // 5. Cộng số dư ví và ghi TransactionLog
      const balanceBefore = user.balance;
      const balanceAfter = balanceBefore + amount;
      await tx.user.update({
        where: { id: user.id },
        data: { balance: { increment: amount } },
      });
      await tx.transactionLog.create({
        data: {
          userId: user.id,
          orderId: orderId || null,
          type: 'MANUAL_RECONCILE',
          amount,
          balanceBefore,
          balanceAfter,
          description: `Đối soát thủ công bởi Admin ${currentUser.username} — Mã tham chiếu NH: ${bankReference}`,
        },
      });

      return { txLog, username: user.username, balanceAfter };
    });

    return NextResponse.json({
      success: true,
      username: result.username,
      balanceAfter: result.balanceAfter,
      sepayId: result.txLog.sepayId,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'DUPLICATE_REFERENCE') {
        return NextResponse.json(
          { error: 'Mã tham chiếu ngân hàng này đã được đối soát trước đó!' },
          { status: 409 }
        );
      }
      if (error.message === 'USER_NOT_FOUND') {
        return NextResponse.json(
          { error: 'Không tìm thấy tài khoản người dùng.' },
          { status: 404 }
        );
      }
      if (error.message === 'ORDER_ALREADY_PAID_OR_MISSING') {
        return NextResponse.json(
          { error: 'Đơn hàng không tồn tại hoặc đã được thanh toán.' },
          { status: 409 }
        );
      }
    }
    console.error('POST /api/admin/sepay/reconcile error:', error);
    return NextResponse.json(
      { error: 'Không thể xử lý đối soát thủ công lúc này.' },
      { status: 500 }
    );
  }
}
