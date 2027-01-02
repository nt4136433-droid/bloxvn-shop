'use client';

import React, { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  ExternalLink,
  QrCode,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Headphones,
} from 'lucide-react';
import { buildVietQRUrl, VIETQR_CONFIG } from '@/lib/vietqr';
import { formatVND } from '@/lib/format';

interface VietQRCardProps {
  orderId: string;
  amount: number;
  compact?: boolean;
  enablePolling?: boolean;
  onPaid?: () => void;
}

type PaymentUiState = 'waiting' | 'paid' | 'expired' | 'support';

interface BankDisplayConfig {
  mode: 'production' | 'test';
  isTest: boolean;
  orderPrefix: string;
  bankCode: string;
  bankAccount: string;
  accountName: string;
}

export default function VietQRCard({
  orderId,
  amount,
  compact = false,
  enablePolling = false,
  onPaid,
}: VietQRCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const [paymentState, setPaymentState] = useState<PaymentUiState>('waiting');
  const [bankConfig, setBankConfig] = useState<BankDisplayConfig>({
    mode: 'production',
    isTest: false,
    orderPrefix: '',
    bankCode: VIETQR_CONFIG.bankId,
    bankAccount: VIETQR_CONFIG.accountNo,
    accountName: VIETQR_CONFIG.accountName,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/payments/config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BankDisplayConfig | null) => {
        if (active && data?.bankAccount) {
          setBankConfig(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const transferMemo =
    bankConfig.isTest && !orderId.startsWith('TEST-')
      ? `${bankConfig.orderPrefix}${orderId}`
      : orderId;

  const qrUrl = `https://qr.sepay.vn/img?acc=${encodeURIComponent(
    bankConfig.bankAccount
  )}&bank=${encodeURIComponent(bankConfig.bankCode)}&amount=${Math.max(
    0,
    Math.round(amount)
  )}&des=${encodeURIComponent(transferMemo)}`;

  useEffect(() => {
    if (!enablePolling || paymentState === 'paid' || paymentState === 'expired') {
      return;
    }

    const checkStatus = async () => {
      try {
        const res = await fetch(
          `/api/payments/status?orderId=${encodeURIComponent(orderId)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { paymentStatus?: string };
        if (data.paymentStatus === 'paid') {
          setPaymentState('paid');
          onPaid?.();
        } else if (data.paymentStatus === 'expired') {
          setPaymentState('expired');
        }
      } catch {
        // Keep waiting quietly on transient network error
      }
    };

    checkStatus();
    const timer = setInterval(checkStatus, 4000);
    return () => clearInterval(timer);
  }, [enablePolling, orderId, paymentState, onPaid]);

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div
      className={`grid gap-5 rounded-xl border border-[#D4AF37]/40 bg-[#1B0D12] p-5 text-left ${
        compact ? 'sm:grid-cols-[180px_1fr]' : 'sm:grid-cols-[220px_1fr]'
      }`}
    >
      {/* QR Image (nền trắng để app ngân hàng quét chuẩn) */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-white p-3 text-center shadow-sm">
        {bankConfig.isTest && (
          <span className="mb-2 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
            CHẾ ĐỘ THỬ NGHIỆM (ADMIN)
          </span>
        )}
        {!imgError && bankConfig.bankAccount ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrUrl}
            alt={`VietQR thanh toán đơn ${transferMemo}`}
            onError={() => setImgError(true)}
            className={`w-full rounded-lg object-contain ${
              compact ? 'max-w-[156px]' : 'max-w-[196px]'
            }`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-slate-600">
            <QrCode className="h-20 w-20" />
            <span className="mt-2 text-xs font-semibold">
              {bankConfig.bankAccount
                ? 'Không tải được ảnh VietQR'
                : 'Chưa cấu hình STK SePay'}
            </span>
          </div>
        )}
        {bankConfig.bankAccount && (
          <a
            href={qrUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#A91B25] hover:underline"
          >
            Mở ảnh QR lớn
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {/* Bank Details */}
      <div className="flex flex-col justify-center space-y-2 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FFD36C]">
            Thanh toán VietQR SePay
          </span>
          {paymentState === 'paid' ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/50 bg-emerald-950/70 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Đã thanh toán
            </span>
          ) : paymentState === 'expired' ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/50 bg-rose-950/70 px-2 py-0.5 text-[10px] font-bold text-rose-300">
              <AlertTriangle className="h-3 w-3" />
              Hết hạn
            </span>
          ) : paymentState === 'support' ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/50 bg-amber-950/70 px-2 py-0.5 text-[10px] font-bold text-amber-200">
              <Headphones className="h-3 w-3" />
              Cần hỗ trợ
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/40 bg-[#251217] px-2 py-0.5 text-[10px] font-semibold text-[#FFF0D0]">
              <Clock className="h-3 w-3 text-[#FFD36C]" />
              {enablePolling ? 'Đang chờ xác nhận tự động...' : 'Tự điền số tiền & ND'}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#251217] px-3 py-2 text-xs">
          <span className="text-[#F5E6D3]/70">Ngân hàng</span>
          <span className="font-semibold text-[#FFF0D0]">
            {bankConfig.bankCode === 'VPB'
              ? 'VPBank (VPB)'
              : bankConfig.bankCode === 'ICB'
              ? 'VietinBank (ICB)'
              : bankConfig.bankCode}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#251217] px-3 py-2 text-xs">
          <span className="text-[#F5E6D3]/70">Chủ tài khoản</span>
          <span className="font-semibold text-[#FFF0D0]">{bankConfig.accountName}</span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#251217] px-3 py-2 text-xs">
          <span className="text-[#F5E6D3]/70">Số tài khoản</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#FFF0D0]">
              {bankConfig.bankAccount || 'Chưa cấu hình'}
            </span>
            {bankConfig.bankAccount && (
              <button
                type="button"
                onClick={() => copyText('acc', bankConfig.bankAccount)}
                className="rounded p-1 text-[#D4AF37] hover:bg-[#3A161F]"
                title="Sao chép số tài khoản"
              >
                {copiedKey === 'acc' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#251217] px-3 py-2 text-xs">
          <span className="text-[#F5E6D3]/70">Số tiền</span>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#FFD36C]">{formatVND(amount)}</span>
            <button
              type="button"
              onClick={() => copyText('amount', String(Math.round(amount)))}
              className="rounded p-1 text-[#D4AF37] hover:bg-[#3A161F]"
              title="Sao chép số tiền"
            >
              {copiedKey === 'amount' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#D4AF37]/60 bg-[#3A161F] px-3 py-2 text-xs">
          <span className="font-semibold text-[#FFD36C]">Nội dung CK</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#FFF0D0]">{transferMemo}</span>
            <button
              type="button"
              onClick={() => copyText('memo', transferMemo)}
              className="rounded p-1 text-[#FFD36C] hover:bg-[#251217]"
              title="Sao chép nội dung chuyển khoản"
            >
              {copiedKey === 'memo' ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {paymentState !== 'paid' && (
          <div className="pt-1 text-[11px] text-[#F5E6D3]/70">
            Chuyển đúng <b>số tiền</b> &amp; <b>nội dung</b> để hệ thống tự xác nhận sau 5–15 giây.{' '}
            <button
              type="button"
              onClick={() => setPaymentState('support')}
              className="font-semibold text-[#FFD36C] underline-offset-2 hover:underline"
            >
              Cần hỗ trợ?
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
