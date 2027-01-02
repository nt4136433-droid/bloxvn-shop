import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  extractPaymentCode,
  getSepayConfig,
  isLegacyNapCode,
  normalizePaymentCode,
  verifySepayApiKey,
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
    // 1. Đọc raw body TRƯỚC khi parse JSON.
    // Hỗ trợ chuyển đổi an toàn: ưu tiên API Key (`Authorization: Apikey ...`),
    // dự phòng HMAC-SHA256 cũ nếu request gửi kèm chữ ký.
    const rawBody = await request.text();
    const authHeader = request.headers.get('authorization');
    const signatureHeader = request.headers.get('x-sepay-signature');
    const timestampHeader = request.headers.get('x-sepay-timestamp');
    const cfg = getSepayConfig();

    const apiKeyCheck = authHeader
      ? verifySepayApiKey(authHeader, cfg.webhookApiKey)
      : { valid: false, reason: 'no_auth_header' };

    const hmacCheck =
      !apiKeyCheck.valid && signatureHeader && timestampHeader
        ? verifySepaySignature({
            rawBody,
            signatureHeader,
            timestampHeader,
            secret: cfg.webhookSecret,
          })
        : { valid: false, reason: 'no_hmac_headers' };

    if (!apiKeyCheck.valid && !hmacCheck.valid) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized webhook request',
          reason: authHeader ? apiKeyCheck.reason : hmacCheck.reason,
        },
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

    const rawId = payload.id as unknown;
    const hasValidIdType =
      typeof rawId === 'number' ||
      (typeof rawId === 'string' && rawId.trim() !== '');
    const sepayId = hasValidIdType ? Number(rawId) : NaN;
    if (!Number.isInteger(sepayId) || sepayId < 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid SePay transaction id' },
        { status: 400 }
      );
    }

    // SePay "Gửi thử (Test)" gửi payload mẫu có id = 0 (đã qua xác thực HMAC-SHA256).
    // Trả 200 để xác nhận kết nối thành công nhưng KHÔNG lưu giao dịch giả, KHÔNG cộng tiền hay xác nhận đơn.
    if (sepayId === 0) {
      return NextResponse.json({
        success: true,
        test: true,
        message: 'Test webhook verified (no balance or order modified).',
      });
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
      const legacyNap = isLegacyNapCode(extractedCode);

      // Không tự cộng tiền với mã NAP{username} cũ — lưu lại để Admin đối soát thủ công
      const order =
        extractedCode && !legacyNap
          ? await tx.order.findFirst({
              where: {
                OR: [
                  { paymentCode: extractedCode },
                  { paymentCode: normalizePaymentCode(extractedCode) },
                  { id: { equals: extractedCode, mode: 'insensitive' } },
                ],
              },
              include: { items: true },
            })
          : null;

      let matchStatus = legacyNap ? 'unmatched' : 'wrong_content';
      let note = legacyNap
        ? `Phát hiện nội dung nạp cũ (${extractedCode}) — cần Admin đối soát thủ công trước khi cộng tiền.`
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
          const isTopup = /^TOPUP/i.test(order.id);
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
              // Cập nhật tồn kho & lượt bán cho đơn mua sản phẩm (TG-)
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
            matchStatus = 'wrong_amount';
            note = `Đơn ${order.id} vừa được xác nhận bởi giao dịch đồng thời khác.`;
          }
        }
      }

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
          note,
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
