'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  CheckCircle2,
  ArrowRight,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { COUPONS } from '@/data/products';
import { CATEGORY_LABELS, formatVND, generateOrderId } from '@/lib/format';
import { Order } from '@/types/shop';
import TetFireworks from '@/components/tet/TetFireworks';
import RobloxUserLookup from '@/components/RobloxUserLookup';
import BoostingContactCard from '@/components/BoostingContactCard';

export default function GioHangPage() {
  const {
    cart,
    cartSubtotal,
    user,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    createOrder,
    showToast,
  } = useShop();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [contact, setContact] = useState(user?.contact || '');
  const [robloxUsername, setRobloxUsername] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const found = COUPONS.find((c) => c.code === appliedCoupon);
    if (!found || cartSubtotal < found.minOrder) return 0;
    if (found.type === 'percent') {
      return Math.round((cartSubtotal * found.value) / 100);
    }
    return Math.min(found.value, cartSubtotal);
  }, [appliedCoupon, cartSubtotal]);

  const finalTotal = Math.max(0, cartSubtotal - discountAmount);

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    const found = COUPONS.find((c) => c.code === code);
    if (!found) {
      setCouponError('Mã giảm giá không hợp lệ.');
      setAppliedCoupon(null);
      return;
    }
    if (cartSubtotal < found.minOrder) {
      setCouponError(
        `Mã ${found.code} yêu cầu đơn tối thiểu ${formatVND(found.minOrder)}.`
      );
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(found.code);
    showToast(`Đã áp dụng mã giảm giá ${found.code}`);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !contact.trim() || !robloxUsername.trim()) {
      setFormError(
        'Vui lòng điền đầy đủ Họ tên, Zalo/Discord liên hệ và Tên tài khoản Roblox.'
      );
      return;
    }

    const order: Order = {
      id: generateOrderId(),
      customerName: customerName.trim(),
      contact: contact.trim(),
      robloxUsername: robloxUsername.trim(),
      note: note.trim() || undefined,
      paymentMethod: 'bank_qr',
      couponCode: appliedCoupon || undefined,
      discountAmount,
      subtotal: cartSubtotal,
      total: finalTotal,
      status: 'pending',
      items: cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        game: item.product.game,
        price: item.product.price,
        quantity: item.quantity,
        category: item.product.category,
        emoji: item.product.emoji,
        note: item.note,
      })),
      createdAt: new Date().toISOString(),
    };

    setSubmitting(true);
    const saved = await createOrder(order);
    setSubmitting(false);
    if (!saved) return;

    clearCart();
    setConfirmedOrder(saved);
  };

  const copyOrderCode = () => {
    if (!confirmedOrder) return;
    navigator.clipboard?.writeText(confirmedOrder.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="glass-card rounded-xl p-6 text-center sm:p-9">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0] sm:text-3xl">
            Đặt Hàng Thành Công!
          </h1>
          <p className="mt-2 text-sm text-[#F5E6D3]/70">
            Cảm ơn <strong className="text-[#FFF0D0]">{confirmedOrder.customerName}</strong>!
            Đã thanh toán <strong className="text-[#FFD36C]">{formatVND(confirmedOrder.total)}</strong> từ số dư ví của bạn.
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#3A161F] px-5 py-2.5">
            <span className="text-xs text-[#F5E6D3]/80">Mã đơn hàng:</span>
            <span className="font-mono text-lg font-extrabold text-blue-700">
              {confirmedOrder.id}
            </span>
            <button
              type="button"
              onClick={copyOrderCode}
              className="rounded-lg bg-[#251217] p-1.5 text-[#F5E6D3]/70 shadow-xs hover:text-[#FFD36C]"
              title="Sao chép mã đơn"
            >
              {copiedId ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="mt-7 space-y-4">
            <TetFireworks active={true} />
            <BoostingContactCard order={confirmedOrder} />
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/tra-cuu?id=${confirmedOrder.id}`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-5 text-sm font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
            >
              <span>Tra cứu đơn hàng</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/vat-pham"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-5 text-sm font-semibold text-[#F5E6D3] hover:bg-[#1B0D12]"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#251217] text-slate-400 shadow-xs">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0]">
          Giỏ hàng của bạn đang trống
        </h1>
        <p className="mt-2 text-sm text-[#F5E6D3]/70">
          Hãy chọn Gamepass, vật phẩm hoặc gói Cày Thuê để bắt đầu đặt hàng.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/vat-pham?cat=gamepass"
            className="rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-5 py-2.5 text-sm font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
          >
            Xem Gamepass
          </Link>
          <Link
            href="/cay-thue"
            className="rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-5 py-2.5 text-sm font-semibold text-[#F5E6D3] hover:bg-[#1B0D12]"
          >
            Xem gói cày thuê
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0] sm:text-3xl">
            Giỏ Hàng & Thanh Toán
          </h1>
          <p className="mt-1 text-sm text-[#F5E6D3]/70">
            Kiểm tra lại sản phẩm và điền thông tin nhận hàng trong game.
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-[#FFD36C] hover:underline"
        >
          Xóa toàn bộ giỏ hàng
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-7">
          {cart.map(({ product, quantity, note: itemNote }) => (
            <div
              key={product.id}
              className="glass-card flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/san-pham/${product.id}`}
                className={`flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${product.accentGradient} text-3xl`}
              >
                {product.emoji}
              </Link>

              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#FFD36C]">
                  {CATEGORY_LABELS[product.category]}
                </div>
                <Link
                  href={`/san-pham/${product.id}`}
                  className="line-clamp-1 text-base font-semibold text-[#FFF0D0] hover:text-[#FFD36C]"
                >
                  {product.name}
                </Link>
                {itemNote && (
                  <p className="mt-0.5 text-xs text-amber-700">Ghi chú: {itemNote}</p>
                )}
                <div className="mt-1 text-sm font-semibold text-[#F5E6D3]">
                  {formatVND(product.price)}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12]">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(product.id, quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center text-[#F5E6D3]/80 hover:text-[#FFF0D0]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-[#FFF0D0]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(
                        product.id,
                        Math.min(Math.max(1, product.stock), quantity + 1)
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center text-[#F5E6D3]/80 hover:text-[#FFF0D0]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-bold text-[#FFD36C]">
                    {formatVND(product.price * quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-[#3A1219] hover:text-[#FFD36C]"
                    title="Xóa sản phẩm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Coupons hint */}
          <div className="glass-card rounded-xl p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#FFF0D0]">
              <Tag className="h-3.5 w-3.5 text-[#FFD36C]" />
              Mã giảm giá khả dụng (bấm để chọn nhanh)
            </div>
            <div className="flex flex-wrap gap-2">
              {COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCouponInput(c.code)}
                  className="rounded-lg border border-dashed border-blue-300 bg-[#3A161F] px-2.5 py-1.5 text-left text-[11px] transition hover:bg-blue-100"
                >
                  <span className="font-mono font-bold text-blue-700">{c.code}</span>
                  <span className="ml-1.5 text-[#F5E6D3]/80">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#FFF0D0]">Thông Tin Thanh Toán</h2>

            <div className="mt-3.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Nhập mã giảm giá (VD: BLOX10)"
                  className="h-9 flex-1 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs uppercase text-[#FFF0D0] placeholder:normal-case placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50"
                >
                  Áp dụng
                </button>
              </div>
              {couponError && (
                <p className="mt-1.5 text-xs text-[#FFD36C]">{couponError}</p>
              )}
              {appliedCoupon && (
                <p className="mt-1.5 text-xs text-emerald-600">
                  Đang áp dụng mã <strong>{appliedCoupon}</strong> (-
                  {formatVND(discountAmount)})
                </p>
              )}
            </div>

            <form onSubmit={handleCheckout} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Họ tên / Biệt danh *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Quân"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  SĐT Zalo / Discord liên hệ *
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="VD: 0987654321"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Tên tài khoản Roblox (Username) *
                </label>
                <input
                  type="text"
                  value={robloxUsername}
                  onChange={(e) => setRobloxUsername(e.target.value)}
                  placeholder="VD: QuanProBF_2026"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
                <RobloxUserLookup
                  username={robloxUsername}
                  onVerified={(canonical) => setRobloxUsername(canonical)}
                />
              </div>

              <div className="rounded-lg border border-[#D4AF37]/40 bg-[#3A161F]/70 p-3 text-xs">
                {user ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#F5E6D3]">
                      Số dư ví: <b className="text-[#FFD36C]">{formatVND(user.balance)}</b>
                    </span>
                    {user.balance < finalTotal ? (
                      <Link
                        href="/nap-the"
                        className="font-bold text-[#FFD36C] underline"
                      >
                        Nạp thêm tiền →
                      </Link>
                    ) : (
                      <span className="font-semibold text-emerald-700">
                        ✓ Đủ số dư thanh toán
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#F5E6D3]/80">
                      Vui lòng đăng nhập để thanh toán bằng ví.
                    </span>
                    <Link
                      href="/dang-nhap"
                      className="font-bold text-[#FFD36C] underline"
                    >
                      Đăng nhập
                    </Link>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Ghi chú đơn hàng
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Khung giờ nhận hàng, yêu cầu đặc biệt..."
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 py-2 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>

              {formError && (
                <div className="rounded-lg border border-rose-500/40 bg-[#3A1219] px-3 py-2 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <div className="space-y-1.5 border-t border-[#D4AF37]/30 pt-3.5 text-sm">
                <div className="flex justify-between text-[#F5E6D3]/70">
                  <span>Tạm tính</span>
                  <span>{formatVND(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Giảm giá ({appliedCoupon})</span>
                    <span>-{formatVND(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#D4AF37]/30 pt-2 text-base font-bold text-[#FFF0D0]">
                  <span>Tổng thanh toán</span>
                  <span className="text-xl text-[#FFD36C]">
                    {formatVND(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-sm font-semibold text-white transition hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-60"
              >
                <span>
                  {submitting ? 'Đang xử lý...' : 'Thanh toán bằng số dư ví'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#F5E6D3]/70">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Lưu trực tiếp vào Database (SQLite / Prisma)
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
