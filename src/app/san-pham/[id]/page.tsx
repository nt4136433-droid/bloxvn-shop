'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ShoppingCart,
  Zap,
  Minus,
  Plus,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import {
  CATEGORY_LABELS,
  formatVND,
  getDiscountPercent,
  getFruitImageUrl,
} from '@/lib/format';
import ProductCard from '@/components/ProductCard';

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { products, addToCart } = useShop();

  const product = useMemo(
    () => products.find((p) => p.id === params.id),
    [products, params.id]
  );

  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="text-5xl">😕</div>
        <h1 className="mt-4 text-2xl font-bold text-[#FFF0D0]">Không tìm thấy sản phẩm</h1>
        <p className="mt-2 text-sm text-[#F5E6D3]/70">
          Sản phẩm này có thể đã được xóa hoặc đường dẫn không đúng.
        </p>
        <Link
          href="/vat-pham"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-5 py-2.5 text-sm font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const fruitImageUrl = getFruitImageUrl(product.id);

  const handleBuyNow = () => {
    addToCart(product, quantity, note.trim() || undefined);
    router.push('/gio-hang');
  };

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#F5E6D3]/70">
        <Link href="/" className="hover:text-[#FFD36C]">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href={`/vat-pham?cat=${product.category}`} className="hover:text-[#FFD36C]">
          {CATEGORY_LABELS[product.category]}
        </Link>
        <span>/</span>
        <span className="font-medium text-[#FFF0D0]">{product.name}</span>
      </div>

      {/* Main Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Visual Box */}
        <div className="lg:col-span-5">
          <div className="glass-card overflow-hidden rounded-xl p-3">
            <div
              className={`relative flex aspect-video items-center justify-center rounded-lg bg-gradient-to-br ${product.accentGradient} sm:aspect-[4/3]`}
            >
              <span className="absolute left-3 top-3 rounded-md bg-[#251217]/90 px-2.5 py-1 text-xs font-semibold text-[#FFF0D0] shadow-xs">
                {CATEGORY_LABELS[product.category]}
              </span>
              {discount > 0 && (
                <span className="absolute right-3 top-3 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                  Giảm {discount}%
                </span>
              )}
              {fruitImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={fruitImageUrl}
                  alt={product.name}
                  className="h-36 w-36 rounded-2xl object-contain drop-shadow-lg"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-[#251217]/85 text-6xl shadow-md backdrop-blur-sm">
                  {product.emoji}
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between px-1 text-xs text-[#F5E6D3]/70">
              <span>
                Còn lại: <strong className="text-[#FFF0D0]">{product.stock}</strong>
              </span>
              <span>
                Đã bán: <strong className="text-[#FFF0D0]">{product.soldCount}</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                <Clock className="h-3.5 w-3.5" />
                {product.deliveryTime}
              </span>
            </div>
          </div>
        </div>

        {/* Info & Purchase Box */}
        <div className="lg:col-span-7">
          <div className="glass-card rounded-xl p-6">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#FFD36C]">
              <span>{CATEGORY_LABELS[product.category]}</span>
              {product.badge && (
                <span className="rounded bg-rose-100 px-2 py-0.5 text-rose-200">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0] sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-[#F5E6D3]/80">
              {product.description}
            </p>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-4 py-3">
              <span className="text-2xl font-extrabold text-[#FFD36C] sm:text-3xl">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-sm text-slate-400 line-through">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Features */}
            <div className="mt-5">
              <h3 className="mb-2.5 text-sm font-semibold text-[#FFF0D0]">
                Quyền lợi & Cam kết
              </h3>
              <ul className="grid gap-2 sm:grid-cols-2">
                {product.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12]/70 p-2.5 text-xs text-[#F5E6D3]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Note input */}
            <div className="mt-5">
              <label className="mb-1.5 block text-xs font-semibold text-[#F5E6D3]">
                Ghi chú (Tên Roblox / Yêu cầu riêng — tùy chọn)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  product.requiresAccount
                    ? 'VD: Username Roblox, level hiện tại, tộc đang dùng...'
                    : 'VD: Username Roblox để kết bạn Gift / Trade'
                }
                className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3.5 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
              />
            </div>

            {/* Quantity + Buttons */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="inline-flex h-11 items-center rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[#F5E6D3]/80 hover:bg-[#1B0D12]"
                  aria-label="Giảm số lượng"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-9 text-center text-sm font-bold text-[#FFF0D0]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[#F5E6D3]/80 hover:bg-[#1B0D12]"
                  aria-label="Tăng số lượng"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, quantity, note.trim() || undefined)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#3A161F] px-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Thêm vào giỏ</span>
              </button>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleBuyNow}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-4 text-sm font-semibold text-white transition hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-40"
              >
                <Zap className="h-4 w-4" />
                <span>Mua ngay</span>
              </button>
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-xs text-[#F5E6D3]/70">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>
                {product.requiresAccount
                  ? 'Không cần nhập mật khẩu trên web'
                  : 'Giao trực tiếp qua Gift / Trade'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-center text-lg font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Sản phẩm cùng danh mục
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[72rem] px-4 py-16 text-center text-[#F5E6D3]/70">
          Đang tải chi tiết sản phẩm...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
