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
  const { user, showToast } = useShop();

  const [mode, setMode] = useState<'card' | 'vietqr'>('card');
  const [telco, setTelco] = useState('VIETTEL');
  const [amount, setAmount] = useState(50000);
  const [serial, setSerial] = useState('');
  const [pin, setPin] = useState('');
  const [accountName, setAccountName] = useState(user?.username || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdTopupId, setCreatedTopupId] = useState<string | null>(null);

  const [qrAmount, setQrAmount] = useState(100000);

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
        <h1 className="text-[clamp(1.25rem,2vw,1.75rem)] font-bold tracking-[-0.02em] text-slate-900">
          Nạp Tiền & Nạp Thẻ Tự Động
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Hỗ trợ nạp qua Thẻ cào (Viettel, Mobi, Vina, Zing, Gate) hoặc chuyển khoản VietQR tự động.
        </p>
      </div>

      {/* User Balance Strip */}
      <div className="glass-card mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3.5">
        <div className="flex items-center gap-2.5 text-sm">
          <Wallet className="h-4 w-4 text-blue-600" />
          {user ? (
            <span>
              Tài khoản: <b className="text-slate-900">{user.displayName}</b> • Số
              dư hiện tại:{' '}
              <b className="text-rose-600">{formatVND(user.balance)}</b>
            </span>
          ) : (
            <span className="text-slate-600">
              Bạn chưa đăng nhập —{' '}
              <Link href="/dang-nhap" className="font-semibold text-blue-600 hover:underline">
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
          <Wallet className="mx-auto h-10 w-10 text-blue-600" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            Vui lòng đăng nhập để nạp tiền
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Bạn cần đăng nhập tài khoản để hệ thống cộng tiền trực tiếp vào ví của bạn.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/dang-nhap"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-700"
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
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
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
              ? 'bg-white text-blue-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <QrCode className="h-4 w-4" />
          <span>Nạp VietQR (Không mất phí)</span>
        </button>
      </div>

      {mode === 'card' ? (
        <div className="glass-card mt-5 rounded-xl p-5 sm:p-7">
          {createdTopupId && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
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
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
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
                        ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{t.label}</div>
                    <div className="mt-0.5 text-[10px] text-slate-500">{t.rate}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Denomination */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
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
                        ? 'border-blue-500 bg-blue-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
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
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Số Seri thẻ *
                </label>
                <input
                  type="text"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="Nhập chính xác số seri..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mã thẻ (PIN) *
                </label>
                <input
                  type="text"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Nhập mã số dưới lớp tráng bạc..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {!user && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên tài khoản / Zalo liên hệ
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="VD: 0987654321 hoặc tên đăng nhập"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <span>{submitting ? 'Đang gửi thẻ...' : 'Nạp thẻ ngay'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Lưu ý: Chọn sai mệnh giá có thể bị mất thẻ theo quy định nhà mạng.
            </p>
          </form>
        </div>
      ) : (
        <div className="glass-card mt-5 space-y-4 rounded-xl p-5 sm:p-7">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Chọn số tiền muốn nạp qua VietQR
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
              {[10000, 20000, 50000, 100000, 200000, 500000, 1000000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setQrAmount(val)}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    qrAmount === val
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {formatVND(val)}
                </button>
              ))}
            </div>
          </div>

          <VietQRCard
            orderId={`NAP-${user.username}`}
            amount={qrAmount}
          />
        </div>
      )}
        </>
      )}
    </div>
  );
}
