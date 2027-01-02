export const VIETQR_CONFIG = {
  bankId: process.env.NEXT_PUBLIC_VIETQR_BANK_ID || 'ICB',
  bankName: process.env.NEXT_PUBLIC_VIETQR_BANK_NAME || 'VietinBank',
  accountNo: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NO || '',
  accountName: process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME || 'TIGON SHOP',
};

export function formatVietinBankSePayMemo(paymentCode: string): string {
  const cleaned = paymentCode
    .trim()
    .toUpperCase()
    .replace(/^SEVQR\s*/i, '')
    .trim();
  return `SEVQR ${cleaned}`;
}

/**
 * Tạo URL ảnh VietQR động qua SePay (https://qr.sepay.vn/img) theo số tiền và mã đơn hàng.
 * Tự động gắn tiền tố SEVQR (chỉ 1 lần) theo yêu cầu VietinBank cá nhân của SePay.
 * Tham khảo: https://docs.sepay.vn/ket-noi-vietinbank.html
 */
export function buildVietQRUrl(amount: number, paymentCode: string): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const des = encodeURIComponent(formatVietinBankSePayMemo(paymentCode));
  const acc = encodeURIComponent(VIETQR_CONFIG.accountNo);
  const bank = encodeURIComponent(VIETQR_CONFIG.bankId);
  return `https://qr.sepay.vn/img?acc=${acc}&bank=${bank}&amount=${safeAmount}&des=${des}`;
}
