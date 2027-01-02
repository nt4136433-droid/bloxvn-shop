import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getSepayConfig, getSepayMode } from '@/lib/sepay';

/**
 * Trả về thông tin tài khoản hiển thị QR (KHÔNG bao giờ trả webhookSecret).
 * Bảo vệ: Chế độ `test` CHỈ hiển thị cho tài khoản `admin`.
 * Khách hàng thường luôn thấy cấu hình ngân hàng chính thức (`production`).
 */
export async function GET() {
  const currentUser = await getCurrentUser();
  const activeMode = getSepayMode();
  const canUseTest = activeMode === 'test' && currentUser?.role === 'admin';
  const cfg = getSepayConfig(canUseTest ? 'test' : 'production');

  return NextResponse.json({
    mode: cfg.mode,
    isTest: cfg.isTest,
    orderPrefix: cfg.orderPrefix,
    bankCode: cfg.bankCode,
    bankAccount: cfg.bankAccount,
    accountName: cfg.accountName,
  });
}
