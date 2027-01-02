import crypto from 'crypto';

export type SepayMode = 'production' | 'test';

export interface SepayConfig {
  mode: SepayMode;
  isTest: boolean;
  orderPrefix: string;
  webhookSecret: string;
  bankAccount: string;
  bankCode: string;
  accountName: string;
}

export function getSepayMode(): SepayMode {
  return process.env.SEPAY_MODE?.trim().toLowerCase() === 'test'
    ? 'test'
    : 'production';
}

/**
 * Lấy cấu hình ngân hàng & webhook theo chế độ.
 * - `production`: Giữ nguyên cấu hình tài khoản ngân hàng chính thức.
 * - `test`: Dùng bộ biến SEPAY_TEST_* riêng biệt, không ghi đè cấu hình chính thức.
 */
export function getSepayConfig(modeOverride?: SepayMode): SepayConfig {
  const mode = modeOverride ?? getSepayMode();
  const isTest = mode === 'test';

  if (isTest) {
    return {
      mode: 'test',
      isTest: true,
      orderPrefix: 'TEST-',
      webhookSecret: process.env.SEPAY_TEST_WEBHOOK_SECRET || '',
      bankAccount: process.env.SEPAY_TEST_BANK_ACCOUNT || '',
      bankCode: process.env.SEPAY_TEST_BANK_CODE || 'VPB',
      accountName: process.env.SEPAY_TEST_ACCOUNT_NAME || 'TIGON SHOP TEST',
    };
  }

  return {
    mode: 'production',
    isTest: false,
    orderPrefix: '',
    webhookSecret: process.env.SEPAY_WEBHOOK_SECRET || '',
    bankAccount:
      process.env.SEPAY_BANK_ACCOUNT ||
      process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO ||
      '',
    bankCode:
      process.env.SEPAY_BANK_CODE ||
      process.env.NEXT_PUBLIC_VIETQR_BANK_ID ||
      'VPB',
    accountName:
      process.env.SEPAY_ACCOUNT_NAME ||
      process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME ||
      'TIGON SHOP',
  };
}

/**
 * Xác thực chữ ký HMAC-SHA256 từ SePay webhook theo chuỗi `${timestamp}.${rawBody}`.
 * Chống replay attack bằng cách giới hạn sai lệch timestamp (mặc định ±300 giây).
 */
export function verifySepaySignature(params: {
  rawBody: string;
  signatureHeader: string | null;
  timestampHeader: string | null;
  secret: string;
  nowMs?: number;
  maxSkewSeconds?: number;
}): { valid: boolean; reason?: string } {
  const {
    rawBody,
    signatureHeader,
    timestampHeader,
    secret,
    nowMs = Date.now(),
    maxSkewSeconds = 300,
  } = params;

  if (!secret) {
    return { valid: false, reason: 'missing_secret_config' };
  }
  if (!signatureHeader || !timestampHeader) {
    return { valid: false, reason: 'missing_headers' };
  }

  const tsNum = Number(timestampHeader.trim());
  if (!Number.isFinite(tsNum) || tsNum <= 0) {
    return { valid: false, reason: 'invalid_timestamp' };
  }

  // Hỗ trợ timestamp tính bằng giây (Unix epoch) hoặc mili-giây
  const tsMs = tsNum < 1e12 ? tsNum * 1000 : tsNum;
  const skewSec = Math.abs(nowMs - tsMs) / 1000;
  if (skewSec > maxSkewSeconds) {
    return { valid: false, reason: 'timestamp_expired' };
  }

  const signedPayload = `${timestampHeader.trim()}.${rawBody}`;
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');
  const expectedB64 = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('base64');

  const cleanedSig = signatureHeader
    .trim()
    .replace(/^(sha256=|v1=)/i, '');

  const sigBufHex = Buffer.from(cleanedSig.toLowerCase(), 'utf8');
  const expBufHex = Buffer.from(expectedHex.toLowerCase(), 'utf8');
  const matchHex =
    sigBufHex.length === expBufHex.length &&
    crypto.timingSafeEqual(sigBufHex, expBufHex);

  const sigBufB64 = Buffer.from(cleanedSig, 'utf8');
  const expBufB64 = Buffer.from(expectedB64, 'utf8');
  const matchB64 =
    sigBufB64.length === expBufB64.length &&
    crypto.timingSafeEqual(sigBufB64, expBufB64);

  if (!matchHex && !matchB64) {
    return { valid: false, reason: 'invalid_signature' };
  }

  return { valid: true };
}

/**
 * Trích xuất mã thanh toán duy nhất từ nội dung chuyển khoản hoặc trường `code` của SePay.
 */
export function extractPaymentCode(
  content: string,
  explicitCode?: string | null
): string | null {
  if (explicitCode && explicitCode.trim()) {
    return explicitCode.trim().toUpperCase();
  }
  const upper = content.toUpperCase();
  const match = upper.match(
    /\b(TEST-TOPUP-\d+|TEST-TG-\d+|TOPUP-\d+|TG-\d+|BLX-\d+|TIGON\s+[A-Z0-9-]+|TG\d{4,12}|BLX\d{4,12})\b/
  );
  if (!match) return null;
  return match[1].replace(/^TIGON\s+/, '').trim();
}

/**
 * Tạo URL VietQR động chính thức của SePay (https://qr.sepay.vn/img)
 */
export function buildSepayQRUrl(params: {
  amount: number;
  paymentCode: string;
  bankAccount?: string;
  bankCode?: string;
}): string {
  const cfg = getSepayConfig();
  const acc = encodeURIComponent(params.bankAccount || cfg.bankAccount);
  const bank = encodeURIComponent(params.bankCode || cfg.bankCode || 'VPB');
  const amount = Math.max(0, Math.round(params.amount));
  const des = encodeURIComponent(params.paymentCode);
  return `https://qr.sepay.vn/img?acc=${acc}&bank=${bank}&amount=${amount}&des=${des}`;
}
