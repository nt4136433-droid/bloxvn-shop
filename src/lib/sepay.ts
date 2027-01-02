import crypto from 'crypto';

export interface SepayConfig {
  webhookApiKey: string;
  webhookSecret: string;
  bankAccount: string;
  bankCode: string;
  accountName: string;
}

/**
 * Lấy cấu hình ngân hàng chính thức & SePay webhook credentials từ biến môi trường.
 */
export function getSepayConfig(): SepayConfig {
  return {
    webhookApiKey: process.env.SEPAY_WEBHOOK_API_KEY || '',
    webhookSecret: process.env.SEPAY_WEBHOOK_SECRET || '',
    bankAccount:
      process.env.SEPAY_BANK_ACCOUNT ||
      process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO ||
      '',
    bankCode:
      process.env.SEPAY_BANK_CODE ||
      process.env.NEXT_PUBLIC_VIETQR_BANK_ID ||
      'ICB',
    accountName:
      process.env.SEPAY_ACCOUNT_NAME ||
      process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME ||
      'TIGON SHOP',
  };
}

/**
 * Xác thực header Authorization theo chuẩn SePay: `Apikey YOUR_API_KEY`.
 * So sánh bằng timing-safe comparison để chống timing attack.
 */
export function verifySepayApiKey(
  authorizationHeader: string | null,
  expectedApiKey: string
): { valid: boolean; reason?: string } {
  if (!expectedApiKey) {
    return { valid: false, reason: 'missing_api_key_config' };
  }
  if (!authorizationHeader) {
    return { valid: false, reason: 'missing_authorization_header' };
  }
  const match = authorizationHeader.trim().match(/^Apikey\s+(.+)$/i);
  if (!match) {
    return { valid: false, reason: 'invalid_authorization_format' };
  }
  const providedBuf = Buffer.from(match[1].trim(), 'utf8');
  const expectedBuf = Buffer.from(expectedApiKey.trim(), 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: 'invalid_api_key' };
  }
  return { valid: true };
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
 * Gắn tiền tố bắt buộc `SEVQR ` cho tài khoản VietinBank cá nhân theo tài liệu SePay.
 * Không thêm trùng nếu mã đã có sẵn `SEVQR`.
 */
export function formatSePayMemo(paymentCode: string): string {
  const cleaned = paymentCode
    .trim()
    .toUpperCase()
    .replace(/^SEVQR\s*/i, '')
    .trim();
  return `SEVQR ${cleaned}`;
}

/**
 * Chuẩn hóa mã thanh toán (chỉ giữ chữ in hoa & số để chống ngân hàng lược bỏ dấu '-' hoặc khoảng trắng).
 */
export function normalizePaymentCode(code: string): string {
  return code
    .toUpperCase()
    .replace(/^SEVQR\s*/i, '')
    .replace(/[^A-Z0-9]/g, '');
}

/**
 * Nhận diện nội dung nạp kiểu cũ NAP{username} (chỉ dùng để đối soát, KHÔNG tự động cộng tiền).
 */
export function isLegacyNapCode(code: string | null): boolean {
  return Boolean(code && /^NAP[A-Z0-9_]{2,}$/i.test(code));
}

/**
 * Trích xuất mã thanh toán duy nhất từ nội dung chuyển khoản hoặc trường `code` của SePay.
 * Hỗ trợ cả trường hợp ngân hàng bỏ dấu gạch ngang (VD: TOPUP123456789, TOPUP-123456, TG123456, NAPusername cũ).
 */
export function extractPaymentCode(
  content: string,
  explicitCode?: string | null
): string | null {
  if (explicitCode && explicitCode.trim()) {
    return normalizePaymentCode(explicitCode.trim());
  }
  const upper = content.toUpperCase();
  const compact = upper.replace(/[-_\s]+/g, ' ');

  // 1. Ưu tiên mã nạp mới / mã đơn hàng chuẩn (chỉ chữ và số hoặc có gạch ngang)
  const orderMatch = upper.match(
    /\b(TOPUP-?\d{6,12}|TG-?\d{4,12}|BLX-?\d{4,12})\b/
  );
  if (orderMatch) {
    return normalizePaymentCode(orderMatch[1]);
  }

  // 2. Fallback: tìm chuỗi không có ranh giới từ (ngân hàng ghép liền chữ/số)
  const gluedMatch = compact
    .replace(/\s+/g, '')
    .match(/(TOPUP\d{6,12}|TG\d{4,12}|BLX\d{4,12})/);
  if (gluedMatch) {
    return normalizePaymentCode(gluedMatch[1]);
  }

  // 3. Nhận diện mã NAP cũ (CHỈ để lưu đối soát cho Admin, không tự cộng tiền)
  const legacyMatch = upper.match(/\b(NAP-?[A-Z0-9_]{2,})\b/);
  if (legacyMatch) {
    return legacyMatch[1].replace(/-/g, '').trim();
  }

  return null;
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
  const bank = encodeURIComponent(params.bankCode || cfg.bankCode || 'ICB');
  const amount = Math.max(0, Math.round(params.amount));
  const des = encodeURIComponent(formatSePayMemo(params.paymentCode));
  return `https://qr.sepay.vn/img?acc=${acc}&bank=${bank}&amount=${amount}&des=${des}`;
}
