'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  QrCode,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { formatVND } from '@/lib/format';
import VietQRCard from '@/components/VietQRCard';

const TELCOS = [
  { id: 'VIETTEL', label: 'Viettel', rate: 'Nhận 80%' },
  { id: 'MOBIFONE', label: 'Mobifone', rate: 'Nhận 78%' },
  { id: 'VINAPHONE', label: 'Vinaphone', rate: 'Nhận 80%' },
  { id: 'ZING', label: 'Thẻ Zing', rate: 'Nhận 85%' },
  { id: 'GATE', label: 'Thẻ Gate', rate: 'Nhận 85%' },
];

const DENOMINATIONS = [10000, 20000, 50000, 100000, 200000, 500000];

export default function NapThePage() {
  const { user, refreshUser, showToast } = useShop();

  const [mode, setMode] = useState<'card' | 'vietqr'>('card');
  const [telco, setTelco] = useState('VIETTEL');
  const [amount, setAmount] = useState(50000);
  const [serial, setSerial] = useState('');
  const [pin, setPin] = useState('');
  const [accountName, setAccountName] = useState(user?.username || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdTopupId, setCreatedTopupId] = useState<string | null>(null);

  const [qrAmount, setQrAmount] = useState(10000);
  const [qrOrder, setQrOrder] = useState<{
    paymentCode: string;
    amount: number;
    expiresAt: string;
  } | null>(null);
  const [qrCreating, setQrCreating] = useState(false);
  const [qrError, setQrError] = useState('');
  const [qrPaid, setQrPaid] = useState(false);

  const handleCreateQrTopup = async () => {
    setQrError('');
    setQrPaid(false);
    setQrCreating(true);
    try {
      const res = await fetch('/api/payments/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: qrAmount }),
      });
      const data = await res.json();
      if (!res.ok) {
        setQrError(data.error || 'Không thể tạo mã nạp tiền lúc này.');
        return;
      }
      setQrOrder({
        paymentCode: data.paymentCode,
        amount: data.amount,
        expiresAt: data.expiresAt,
      });
      showToast(`Đã tạo mã nạp tiền ${data.paymentCode}!`);
    } catch {
      setQrError('Lỗi kết nối máy chủ.');
    } finally {
      setQrCreating(false);
    }
  };

  const handleCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!serial.trim() || !pin.trim()) {
      setError('Vui lòng nhập đầy đủ Số Seri và Mã thẻ.');
      return;
    }

    const topupId = `TOPUP-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: topupId,
          customerName: user?.displayName || accountName.trim() || 'Khách nạp thẻ',
          contact: user?.contact || accountName.trim() || 'Nạp thẻ trên web',
          robloxUsername: accountName.trim() || user?.username || 'KhachNapThe',
          note: `NẠP THẺ ${telco} ${formatVND(amount)} | Seri: ${serial.trim()} | Mã thẻ: ${pin.trim()}`,
          paymentMethod: 'card',
          subtotal: amount,
          total: amount,
          items: [
            {
              productId: 'gp-x2-mastery',
              productName: `Nạp thẻ ${telco} ${formatVND(amount)}`,
              price: amount,
              quantity: 1,
              category: 'gamepass',
              emoji: '💳',
              note: `Seri: ${serial.trim()} | Mã: ${pin.trim()}`,
            },
          ],
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setError(err.error || 'Không thể gửi thẻ lúc này.');
        return;
      }

      setCreatedTopupId(topupId);
      setSerial('');
      setPin('');
      showToast(`Đã gửi thẻ ${telco} ${formatVND(amount)} chờ duyệt!`);
    } catch {
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="text-center">
        <h1 className="text-[clamp(1.25rem,2vw,1.75rem)] font-bold tracking-[-0.02em] text-[#FFF0D0]">
          Nạp Tiền & Nạp Thẻ Tự Động
        </h1>
        <p className="mt-1.5 text-sm text-[#F5E6D3]/70">
          Hỗ trợ nạp qua Thẻ cào (Viettel, Mobi, Vina, Zing, Gate) hoặc chuyển khoản VietQR tự động.
        </p>
      </div>

      {/* User Balance Strip */}
      <div className="glass-card mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-sm">
          <Wallet className="h-4 w-4 text-[#FFD36C]" />
          {user ? (
            <span>
              Tài khoản: <b className="text-[#FFF0D0]">{user.displayName}</b> • Số
              dư hiện tại:{' '}
              <b className="text-[#FFD36C]">{formatVND(user.balance)}</b>
            </span>
          ) : (
            <span className="text-[#F5E6D3]/80">
              Bạn chưa đăng nhập —{' '}
              <Link href="/dang-nhap" className="font-semibold text-[#FFD36C] hover:underline">
                Đăng nhập
              </Link>{' '}
              để nhận tiền trực tiếp vào ví.
            </span>
          )}
        </div>
      </div>

      {/* Mode Switcher */}
      {!user ? (
        <div className="glass-card mt-6 rounded-xl p-8 text-center">
          <Wallet className="mx-auto h-10 w-10 text-[#FFD36C]" />
          <h2 className="mt-3 text-lg font-bold text-[#FFF0D0]">
            Vui lòng đăng nhập để nạp tiền
          </h2>
          <p className="mt-1 text-sm text-[#F5E6D3]/70">
            Bạn cần đăng nhập tài khoản để hệ thống cộng tiền trực tiếp vào ví của bạn.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/dang-nhap"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-6 text-sm font-semibold text-white transition hover:from-[#C01E29] hover:to-[#7E121B]"
            >
              Đăng nhập ngay
            </Link>
          </div>
        </div>
      ) : (
        <>
      <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => setMode('card')}
          className={`flex h-10 items-center justify-center gap-2 rounded-lg text-xs font-bold transition sm:text-sm ${
            mode === 'card'
              ? 'bg-white text-[#FFD36C] shadow-xs'
              : 'text-[#F5E6D3]/80 hover:text-[#FFF0D0]'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          <span>Nạp Thẻ Cào</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('vietqr')}
          className={`flex h-10 items-center justify-center gap-2 rounded-lg text-xs font-bold transition sm:text-sm ${
            mode === 'vietqr'
              ? 'bg-white text-[#FFD36C] shadow-xs'
              : 'text-[#F5E6D3]/80 hover:text-[#FFF0D0]'
          }`}
        >
          <QrCode className="h-4 w-4" />
          <span>Nạp VietQR (Không mất phí)</span>
        </button>
      </div>

      {mode === 'card' ? (
        <div className="glass-card mt-5 rounded-xl p-5 sm:p-7">
          {createdTopupId && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-[#1D2B1F] p-4 text-xs text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Đã gửi thẻ thành công! Mã giao dịch:{' '}
                  <b className="font-mono">{createdTopupId}</b>
                </span>
              </div>
              <Link
                href={`/tra-cuu?id=${createdTopupId}`}
                className="font-bold text-emerald-700 underline"
              >
                Xem trạng thái
              </Link>
            </div>
          )}

          <form onSubmit={handleCardSubmit} className="space-y-5">
            {/* Step 1: Telco */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#F5E6D3]">
                1. Chọn loại thẻ
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {TELCOS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTelco(t.id)}
                    className={`rounded-xl border p-2.5 text-center transition ${
                      telco === t.id
                        ? 'border-blue-500 bg-[#3A161F] text-blue-700 shadow-xs'
                        : 'border-[#D4AF37]/30 bg-white text-[#F5E6D3] hover:bg-[#1B0D12]'
                    }`}
                  >
                    <div className="text-xs font-bold">{t.label}</div>
                    <div className="mt-0.5 text-[10px] text-[#F5E6D3]/70">{t.rate}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Denomination */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#F5E6D3]">
                2. Chọn mệnh giá thẻ
              </label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {DENOMINATIONS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                      amount === val
                        ? 'border-blue-500 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white shadow-xs'
                        : 'border-[#D4AF37]/30 bg-white text-[#FFF0D0] hover:bg-[#1B0D12]'
                    }`}
                  >
                    {formatVND(val)}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Serial & PIN */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Số Seri thẻ *
                </label>
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="Nhập chính xác số seri..."
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Mã thẻ (PIN) *
                </label>
                <input
                  type="text"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Nhập mã số dưới lớp tráng bạc..."
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {!user && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Tên tài khoản / Zalo liên hệ
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="VD: 0987654321 hoặc tên đăng nhập"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-[#3A1219] px-3.5 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-sm font-bold text-white transition hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-60"
            >
              <span>{submitting ? 'Đang gửi thẻ...' : 'Nạp thẻ ngay'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#F5E6D3]/70">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Lưu ý: Chọn sai mệnh giá có thể bị mất thẻ theo quy định nhà mạng.
            </p>
          </form>
        </div>
      ) : (
        <div className="glass-card mt-5 space-y-4 rounded-xl p-5 sm:p-7">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#F5E6D3]">
              Chọn số tiền muốn nạp qua VietQR
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
              {[10000, 20000, 50000, 100000, 200000, 500000, 1000000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setQrAmount(val);
                    setQrOrder(null);
                    setQrPaid(false);
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    qrAmount === val
                      ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border-[#FFD36C] text-[#FFD36C]'
                      : 'border-[#D4AF37]/30 bg-[#1B0D12] text-[#FFF0D0] hover:border-[#D4AF37]'
                  }`}
                >
                  {formatVND(val)}
                </button>
              ))}
            </div>
          </div>

          {qrError && (
            <div className="rounded-xl border border-rose-500/40 bg-[#3A1219] p-3 text-xs text-rose-200">
              {qrError}
            </div>
          )}

          {qrPaid && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/60 p-4 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Nạp tiền thành công! Số dư ví của bạn đã được hệ thống cập nhật tự động.
              </span>
            </div>
          )}

          {!qrOrder ? (
            <button
              type="button"
              onClick={handleCreateQrTopup}
              disabled={qrCreating}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#FFD36C]/60 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] text-sm font-bold text-[#FFF0D0] transition hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-60"
            >
              <QrCode className="h-4 w-4 text-[#FFD36C]" />
              <span>
                {qrCreating
                  ? 'Đang tạo mã nạp tiền...'
                  : `Tạo mã QR nạp ${formatVND(qrAmount)}`}
              </span>
            </button>
          ) : (
            <VietQRCard
              orderId={qrOrder.paymentCode}
              amount={qrOrder.amount}
              enablePolling={true}
              onPaid={() => {
                setQrPaid(true);
                refreshUser();
                showToast(`Đã cộng ${formatVND(qrOrder.amount)} vào ví thành công!`);
              }}
            />
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
}
