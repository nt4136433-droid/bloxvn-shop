export const VIETQR_CONFIG = {
  bankId: process.env.NEXT_PUBLIC_VIETQR_BANK_ID || 'ICB',
  bankName: process.env.NEXT_PUBLIC_VIETQR_BANK_NAME || 'VietinBank',
  accountNo: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO || '0900123456',
  accountName: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME || 'SHOP TYGON',
};

/**
 * Tạo URL ảnh VietQR tự động theo số tiền và mã đơn hàng.
 * Tham khảo định dạng chính thức của https://vietqr.io
 */
export function buildVietQRUrl(amount: number, orderId: string): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const memo = encodeURIComponent(`BLOXVN ${orderId}`);
  const accountName = encodeURIComponent(VIETQR_CONFIG.accountName);
  return `https://img.vietqr.io/image/${VIETQR_CONFIG.bankId}-${VIETQR_CONFIG.accountNo}-compact2.png?amount=${safeAmount}&addInfo=${memo}&accountName=${accountName}`;
}
