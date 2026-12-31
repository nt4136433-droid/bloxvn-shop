'use client';

import React, { useState } from 'react';
import { Copy, Check, ExternalLink, QrCode } from 'lucide-react';
import { buildVietQRUrl, VIETQR_CONFIG } from '@/lib/vietqr';
import { formatVND } from '@/lib/format';

interface VietQRCardProps {
  orderId: string;
  amount: number;
  compact?: boolean;
}

export default function VietQRCard({ orderId, amount, compact = false }: VietQRCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const useStaticQr = VIETQR_CONFIG.accountNo === '0900123456';
  const qrUrl = useStaticQr
    ? '/qr-vietinbank.jpg'
    : buildVietQRUrl(amount, orderId);
  const transferMemo = `TYGON ${orderId}`;

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div
      className={`grid gap-5 rounded-xl border border-blue-200 bg-blue-50/40 p-5 text-left ${
        compact ? 'sm:grid-cols-[180px_1fr]' : 'sm:grid-cols-[220px_1fr]'
      }`}
    >
      {/* QR Image */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-3 text-center shadow-xs">
        {!imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrUrl}
            alt={`VietQR thanh toán đơn ${orderId}`}
            onError={() => setImgError(true)}
            className={`w-full rounded-lg object-contain ${
              compact ? 'max-w-[156px]' : 'max-w-[196px]'
            }`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-slate-600">
            <QrCode className="h-20 w-20" />
            <span className="mt-2 text-xs font-semibold">
              Không tải được ảnh VietQR
            </span>
          </div>
        )}
        <a
          href={qrUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
        >
          Mở ảnh QR lớn
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Bank Details */}
      <div className="flex flex-col justify-center space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Thanh toán VietQR tự động
          </span>
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            Tự điền số tiền & ND
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="text-slate-500">Ngân hàng</span>
          <span className="font-semibold text-slate-900">
            {VIETQR_CONFIG.bankName} ({VIETQR_CONFIG.bankId})
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="text-slate-500">Chủ tài khoản</span>
          <span className="font-semibold text-slate-900">{VIETQR_CONFIG.accountName}</span>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="text-slate-500">Số tài khoản</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-slate-900">
              {VIETQR_CONFIG.accountNo}
            </span>
            <button
              type="button"
              onClick={() => copyText('acc', VIETQR_CONFIG.accountNo)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
              title="Sao chép số tài khoản"
            >
              {copiedKey === 'acc' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="text-slate-500">Số tiền</span>
          <div className="flex items-center gap-2">
            <span className="font-bold text-rose-600">{formatVND(amount)}</span>
            <button
              type="button"
              onClick={() => copyText('amount', String(Math.round(amount)))}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
              title="Sao chép số tiền"
            >
              {copiedKey === 'amount' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs">
          <span className="font-medium text-amber-800">Nội dung CK</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-amber-900">{transferMemo}</span>
            <button
              type="button"
              onClick={() => copyText('memo', transferMemo)}
              className="rounded p-1 text-amber-700 hover:bg-amber-100"
              title="Sao chép nội dung chuyển khoản"
            >
              {copiedKey === 'memo' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
