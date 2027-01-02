import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  extractPaymentCode,
  getSepayConfig,
  verifySepaySignature,
} from '@/lib/sepay';

interface SepayWebhookPayload {
  id?: number;
  gateway?: string;
  transactionDate?: string;
  accountNumber?: string;
  code?: string | null;
  content?: string;
  transferType?: string;
  transferAmount?: number;
  referenceCode?: string;
  description?: string;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Đọc raw body TRƯỚC khi parse JSON để xác thực HMAC-SHA256 chính xác
    const rawBody = await request.text();
    const signatureHeader = request.headers.get('x-sepay-signature');
    const timestampHeader = request.headers.get('x-sepay-timestamp');
    const cfg = getSepayConfig();

    const verification = verifySepaySignature({
      rawBody,
      signatureHeader,
      timestampHeader,
      secret: cfg.webhookSecret,
    });

    if (!verification.valid) {
      return NextResponse.json(
        { success: false, error: 'Invalid webhook signature', reason: verification.reason },
        { status: 401 }
      );
    }

    // 2. Parse JSON sau khi đã xác thực chữ ký
    let payload: SepayWebhookPayload;
    try {
      payload = JSON.parse(rawBody) as SepayWebhookPayload;
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    const sepayId = Number(payload.id);
    if (!Number.isInteger(sepayId) || sepayId <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid SePay transaction id' },
        { status: 400 }
      );
    }

    const transferType = String(payload.transferType || '').toLowerCase();
    const transferAmount = Math.round(Number(payload.transferAmount || 0));
    const accountNumber = String(payload.accountNumber || '').trim();
    const content = String(payload.content || payload.description || '').trim();
    const extractedCode = extractPaymentCode(content, payload.code);

    // Bỏ qua tiền ra nhưng vẫn trả 200 để SePay không retry vô hạn
    if (transferType !== 'in') {
      return NextResponse.json({
        success: true,
        ignored: true,
        reason: 'not_incoming_transfer',
      });
    }

    // 3. Kiểm tra trùng lặp giao dịch SePay
    const existingTx = await prisma.sepayTransaction.findUnique({
      where: { sepayId },
    });
    if (existingTx) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        matchStatus: existingTx.matchStatus,
        orderId: existingTx.orderId,
      });
    }

    // Kiểm tra đúng số tài khoản nhận (nếu đã cấu hình SEPAY_BANK_ACCOUNT)
    if (
      cfg.bankAccount &&
      accountNumber &&
      accountNumber !== cfg.bankAccount.trim()
    ) {
      await prisma.sepayTransaction.create({
        data: {
          sepayId,
          gateway: payload.gateway || null,
          transactionDate: payload.transactionDate || null,
          accountNumber,
          transferType,
          transferAmount,
          code: extractedCode,
          content,
          referenceCode: payload.referenceCode || null,
          matchStatus: 'unmatched',
          note: `Sai số tài khoản nhận (${accountNumber})`,
          rawPayload: rawBody,
        },
      });
      return NextResponse.json({
        success: true,
        matchStatus: 'unmatched',
        reason: 'account_mismatch',
      });
    }

    // 4. Tìm đơn hàng khớp mã thanh toán & xử lý nguyên tử trong transaction
    const result = await prisma.$transaction(async (tx) => {
      // Bảo vệ tách biệt dữ liệu:
      // - Chế độ test CHỈ được phép xử lý đơn có tiền tố TEST-, KHÔNG bao giờ động đến đơn thật.
      // - Chế độ production KHÔNG bao giờ xử lý đơn TEST-.
      const codeIsTest = extractedCode ? extractedCode.startsWith('TEST-') : false;
      const modeMismatch = cfg.isTest ? !codeIsTest : codeIsTest;

      const order =
        extractedCode && !modeMismatch
          ? await tx.order.findFirst({
              where: {
                OR: [
                  { paymentCode: extractedCode },
                  { id: { equals: extractedCode, mode: 'insensitive' } },
                ],
              },
              include: { items: true },
            })
          : null;

      let matchStatus = modeMismatch ? 'unmatched' : 'wrong_content';
      let note = modeMismatch
        ? cfg.isTest
          ? 'Chế độ TEST bỏ qua mã đơn không có tiền tố TEST- (bảo vệ dữ liệu thật).'
          : 'Chế độ PRODUCTION bỏ qua mã đơn TEST- (không làm gián đoạn giao dịch thật).'
        : 'Không tìm thấy mã đơn hàng khớp trong nội dung chuyển khoản.';

      if (order) {
        const isExpired =
          order.status === 'cancelled' ||
          (order.expiresAt !== null && order.expiresAt.getTime() < Date.now());

        if (order.paymentStatus === 'paid') {
          matchStatus = 'wrong_amount';
          note = `Đơn ${order.id} đã được thanh toán trước đó (nghi ngờ chuyển trùng).`;
        } else if (isExpired) {
          matchStatus = 'expired';
          note = `Tiền đến sau khi đơn ${order.id} đã hết hạn hoặc bị hủy.`;
        } else if (transferAmount !== order.total) {
          matchStatus = 'wrong_amount';
          note =
            transferAmount < order.total
              ? `Thiếu tiền: nhận ${transferAmount}đ / cần ${order.total}đ.`
              : `Thừa tiền: nhận ${transferAmount}đ / cần ${order.total}đ.`;
        } else {
          // Cập nhật nguyên tử có điều kiện để chống double-processing đồng thời
          const isTopup =
            order.id.startsWith('TOPUP-') || order.id.startsWith('TEST-TOPUP-');
          const claim = await tx.order.updateMany({
            where: {
              id: order.id,
              paymentStatus: { not: 'paid' },
            },
            data: {
              paymentStatus: 'paid',
              paidAt: new Date(),
              status: isTopup ? 'completed' : 'processing',
            },
          });

          if (claim.count === 1) {
            matchStatus = 'matched';
            note = `Khớp thành công đơn ${order.id} (${transferAmount}đ).`;

            // Chỉ cộng số dư ví & trừ tồn kho thật khi ở chế độ PRODUCTION
            if (!cfg.isTest) {
              if (isTopup && order.userId) {
                const user = await tx.user.findUnique({
                  where: { id: order.userId },
                  select: { balance: true },
                });
                const balanceBefore = user?.balance ?? 0;
                await tx.user.update({
                  where: { id: order.userId },
                  data: { balance: { increment: order.total } },
                });
                await tx.transactionLog.create({
                  data: {
                    userId: order.userId,
                    orderId: order.id,
                    type: 'SEPAY_TOPUP',
                    amount: order.total,
                    balanceBefore,
                    balanceAfter: balanceBefore + order.total,
                    description: `Nạp ví tự động qua SePay (Mã GD #${sepayId})`,
                  },
                });
              } else {
                // Cập nhật tồn kho & lượt bán cho đơn mua sản phẩm thật (TG-)
                for (const item of order.items) {
                  if (!item.productId) continue;
                  await tx.product.updateMany({
                    where: { id: item.productId, stock: { gte: item.quantity } },
                    data: {
                      stock: { decrement: item.quantity },
                      soldCount: { increment: item.quantity },
                    },
                  });
                }
              }
            } else {
              note = `Khớp thử nghiệm đơn ${order.id} (${transferAmount}đ) — không thay đổi số dư ví & tồn kho thật.`;
            }
          } else {
            matchStatus = 'wrong_amount';
            note = `Đơn ${order.id} vừa được xác nhận bởi giao dịch đồng thời khác.`;
          }
        }
      }

      const noteWithMode = cfg.isTest ? `[TEST] ${note}` : note;

      const saved = await tx.sepayTransaction.create({
        data: {
          sepayId,
          gateway: payload.gateway || null,
          transactionDate: payload.transactionDate || null,
          accountNumber: accountNumber || null,
          transferType,
          transferAmount,
          code: extractedCode,
          content,
          referenceCode: payload.referenceCode || null,
          orderId: order?.id || null,
          matchStatus,
          note: noteWithMode,
          rawPayload: rawBody,
        },
      });

      return saved;
    });

    return NextResponse.json({
      success: true,
      matchStatus: result.matchStatus,
      orderId: result.orderId,
      sepayId: result.sepayId,
    });
  } catch (error) {
    // Bắt lỗi unique constraint P2002 khi 2 webhook giống hệt nhau đến cùng lúc
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === 'P2002'
    ) {
      return NextResponse.json({
        success: true,
        duplicate: true,
      });
    }
    console.error('POST /api/webhooks/sepay error:', error);
    return NextResponse.json(
      { success: false, error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
