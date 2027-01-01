'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, PackageCheck, Clock, User, QrCode, CheckCircle2, Swords } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import {
  formatDateTime,
  formatVND,
  ORDER_STATUS_CONFIG,
  PAYMENT_METHOD_LABELS,
} from '@/lib/format';
import VietQRCard from '@/components/VietQRCard';
import BoostingContactCard from '@/components/BoostingContactCard';

function TraCuuContent() {
  const { orders } = useShop();
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const initialType = searchParams.get('loai') === 'cay-thue' ? 'boosting' : 'all';

  const [query, setQuery] = useState(initialId);
  const [orderType, setOrderType] = useState<'all' | 'boosting'>(initialType);
  const [openQrId, setOpenQrId] = useState<string | null>(initialId || null);

  const matchedOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (
        orderType === 'boosting' &&
        !o.items.some((i) => i.category === 'boosting')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.contact.toLowerCase().includes(q) ||
        o.robloxUsername.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
      );
    });
  }, [orders, query, orderType]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="text-center">
        <h1 className="text-[clamp(1.25rem,2vw,1.75rem)] font-bold tracking-[-0.02em] text-[#FFF0D0]">
          Tra Cứu Đơn Hàng
        </h1>
        <p className="mt-1.5 text-sm text-[#F5E6D3]/70">
          Nhập mã đơn hàng (VD: <span className="font-mono font-semibold text-[#FFD36C]">BX-884512</span>),
          SĐT Zalo hoặc Username Roblox để kiểm tra tiến độ.
        </p>
      </div>

      {/* Search Bar & Type Filter */}
      <div className="glass-card mx-auto mt-6 max-w-2xl space-y-2.5 rounded-xl p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập mã đơn hàng, SĐT hoặc tên Roblox..."
            className="h-11 w-full rounded-lg bg-[#1B0D12] pl-10 pr-4 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:bg-[#251217] focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex flex-wrap gap-2 px-1">
          <button
            type="button"
            onClick={() => setOrderType('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              orderType === 'all'
                ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white'
                : 'bg-[#1B0D12] text-[#F5E6D3]/80 hover:bg-slate-200'
            }`}
          >
            Tất cả đơn hàng
          </button>
          <button
            type="button"
            onClick={() => setOrderType('boosting')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              orderType === 'boosting'
                ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white'
                : 'bg-[#1B0D12] text-[#F5E6D3]/80 hover:bg-slate-200'
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            Tiến trình Cày thuê
          </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="mt-8 space-y-4">
        <div className="text-xs font-medium text-[#F5E6D3]/70">
          {query.trim()
            ? `Tìm thấy ${matchedOrders.length} đơn hàng phù hợp`
            : `Danh sách đơn hàng gần đây (${orders.length})`}
        </div>

        {matchedOrders.length === 0 ? (
          <div className="glass-card rounded-xl py-16 text-center">
            <PackageCheck className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-[#FFF0D0]">
              Không tìm thấy đơn hàng nào
            </h3>
            <p className="mt-1 text-xs text-[#F5E6D3]/70">
              Vui lòng kiểm tra lại mã đơn hoặc SĐT đã dùng khi đặt hàng.
            </p>
          </div>
        ) : (
          matchedOrders.map((order) => {
            const isBoostingOrder = order.items.some((i) => i.category === 'boosting');
            const status = ORDER_STATUS_CONFIG[order.status];
            const displayStatusLabel = isBoostingOrder
              ? order.status === 'processing'
                ? 'Đang cày'
                : order.status === 'completed'
                ? 'Đã hoàn thành'
                : status.label
              : status.label;

            const lightStatusClass =
              order.status === 'completed'
                ? 'border-emerald-500/40 bg-[#1D2B1F] text-emerald-700'
                : order.status === 'processing'
                ? 'border-[#D4AF37]/40 bg-[#3A161F] text-blue-700'
                : order.status === 'cancelled'
                ? 'border-rose-500/40 bg-[#3A1219] text-rose-200'
                : 'border-[#D4AF37]/45 bg-[#2D2111] text-amber-700';

            return (
              <div key={order.id} className="glass-card overflow-hidden rounded-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/30 bg-[#1B0D12] px-5 py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#FFD36C]">
                      {order.id}
                    </span>
                    {isBoostingOrder && (
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        Cày thuê
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-[#F5E6D3]/70">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-semibold ${lightStatusClass}`}
                  >
                    {order.status === 'processing' && isBoostingOrder && (
                      <span className="h-2 w-2 animate-pulse rounded-full bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50" />
                    )}
                    {displayStatusLabel}
                  </span>
                </div>

                {/* Progress Bar for Boosting Orders */}
                {isBoostingOrder && order.status !== 'cancelled' && (
                  <div className="border-b border-[#D4AF37]/20 bg-[#3A161F]/40 px-5 py-3">
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                      <div className="flex items-center justify-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>1. Đã đặt / Thanh toán</span>
                      </div>
                      <div
                        className={`flex items-center justify-center gap-1 ${
                          order.status === 'processing'
                            ? 'text-blue-700 font-bold'
                            : order.status === 'completed'
                            ? 'text-emerald-700'
                            : 'text-slate-400'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>2. Đang cày</span>
                      </div>
                      <div
                        className={`flex items-center justify-center gap-1 ${
                          order.status === 'completed'
                            ? 'text-emerald-700 font-bold'
                            : 'text-slate-400'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>3. Đã hoàn thành</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-5 p-5 md:grid-cols-12">
                  <div className="space-y-2 md:col-span-7">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.productId}-${idx}`}
                        className="flex items-center gap-3 rounded-lg border border-[#D4AF37]/20 bg-[#1B0D12] p-2.5"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#251217] text-xl shadow-xs">
                          {item.emoji}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-[#FFF0D0]">
                            {item.productName}
                          </div>
                          <div className="text-xs text-[#F5E6D3]/70">
                            SL: {item.quantity} × {formatVND(item.price)}
                          </div>
                        </div>
                        <div className="text-sm font-bold text-[#FFD36C]">
                          {formatVND(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                    {order.note && (
                      <p className="text-xs text-amber-700">Ghi chú: {order.note}</p>
                    )}
                  </div>

                  <div className="space-y-2 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12]/70 p-4 text-xs md:col-span-5">
                    <div className="flex items-center gap-1.5 font-semibold text-[#FFF0D0]">
                      <User className="h-3.5 w-3.5 text-[#FFD36C]" />
                      {order.customerName}
                    </div>
                    <div className="flex justify-between text-[#F5E6D3]/70">
                      <span>Roblox:</span>
                      <span className="font-mono font-semibold text-[#FFF0D0]">
                        {order.robloxUsername}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#F5E6D3]/70">
                      <span>Liên hệ:</span>
                      <span className="text-[#FFF0D0]">{order.contact}</span>
                    </div>
                    <div className="flex justify-between text-[#F5E6D3]/70">
                      <span>Thanh toán:</span>
                      <span className="text-[#FFF0D0]">
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#D4AF37]/30 pt-2 text-sm font-bold">
                      <span className="text-[#F5E6D3]">Tổng tiền:</span>
                      <span className="text-[#FFD36C]">{formatVND(order.total)}</span>
                    </div>
                    {order.status === 'pending' && order.paymentMethod === 'bank_qr' && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenQrId((prev) => (prev === order.id ? null : order.id))
                        }
                        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 py-2 text-xs font-semibold text-white transition hover:from-[#C01E29] hover:to-[#7E121B]"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        <span>
                          {openQrId === order.id
                            ? 'Ẩn mã VietQR'
                            : 'Hiện mã VietQR thanh toán'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {openQrId === order.id && order.status === 'pending' && (
                  <div className="space-y-4 border-t border-[#D4AF37]/30 bg-[#1B0D12]/50 p-5">
                    <VietQRCard orderId={order.id} amount={order.total} compact />
                    <BoostingContactCard order={order} />
                  </div>
                )}

                {openQrId !== order.id && isBoostingOrder && order.status === 'pending' && (
                  <div className="border-t border-[#D4AF37]/30 bg-[#1B0D12]/50 p-5">
                    <BoostingContactCard order={order} />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function TraCuuPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-[#F5E6D3]/70">
          Đang tải dữ liệu đơn hàng...
        </div>
      }
    >
      <TraCuuContent />
    </Suspense>
  );
}
