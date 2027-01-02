import { NextResponse } from 'next/server';
import { getSepayConfig } from '@/lib/sepay';

/**
 * Trả về thông tin tài khoản ngân hàng chính thức để hiển thị VietQR.
 * KHÔNG bao giờ trả về SEPAY_WEBHOOK_SECRET.
 */
export async function GET() {
  const cfg = getSepayConfig();

  return NextResponse.json({
    bankCode: cfg.bankCode,
    bankAccount: cfg.bankAccount,
    accountName: cfg.accountName,
  });
}
