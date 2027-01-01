'use client';

import React from 'react';
import Link from 'next/link';
import { PackageCheck, ShoppingCart } from 'lucide-react';
import { Product } from '@/types/shop';
import {
  CATEGORY_LABELS,
  formatVND,
  getDiscountPercent,
  getFruitImageUrl,
} from '@/lib/format';
import { useShop } from '@/context/ShopContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useShop();
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const fruitImageUrl = getFruitImageUrl(product.id);

  const rarityBorder =
    product.rarity === 'mythical'
      ? 'border-rose-200 hover:border-rose-400'
      : product.rarity === 'legendary'
      ? 'border-amber-200 hover:border-amber-400'
      : product.rarity === 'rare'
      ? 'border-blue-200 hover:border-blue-400'
      : 'border-slate-200';

  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#D4AF37]/35 bg-[#251217] transition duration-300 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-[0_0_24px_rgba(212,175,55,0.22)]">
      {/* 16:9 Thumbnail matching shopjoivn.com */}
      <Link
        href={`/san-pham/${product.id}`}
        className={`relative block aspect-video w-full overflow-hidden bg-gradient-to-br ${product.accentGradient}`}
      >
        <div className="absolute inset-0 flex items-center justify-center p-2">
          {fruitImageUrl ? (
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm transition duration-200 group-hover:scale-110">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={fruitImageUrl}
                alt={product.name}
                className="h-full w-full object-contain object-center"
              />
            </div>
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/85 text-4xl shadow-sm backdrop-blur-sm transition duration-200 group-hover:scale-110">
              {product.emoji}
            </div>
          )}
        </div>

        {/* Category tag top-left */}
        <span className="absolute left-2 top-2 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-800 shadow-xs backdrop-blur">
          {CATEGORY_LABELS[product.category]}
        </span>

        {/* Discount badge top-right */}
        {discount > 0 && (
          <span className="absolute right-2 top-2 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
            -{discount}%
          </span>
        )}

        {/* Optional hot badge bottom-left */}
        {product.badge && (
          <span className="absolute bottom-2 left-2 rounded-md bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {product.badge}
          </span>
        )}
      </Link>

      {/* Body matching .nik-body / .ngk-body centered clean style */}
      <div className="flex flex-1 flex-col items-center px-3.5 pb-4 pt-3.5 text-center">
        <Link
          href={`/san-pham/${product.id}`}
          className="line-clamp-1 text-[15px] font-semibold leading-[1.3] text-slate-900 transition hover:text-blue-600"
        >
          {product.name}
        </Link>

        {/* Meta row with bottom divider */}
        <div className="mb-3 mt-1.5 flex w-full items-center justify-center gap-1.5 border-b border-slate-200 pb-2.5 text-[13px] text-slate-500">
          <PackageCheck className="h-[15px] w-[15px] shrink-0 text-blue-600" />
          <span>
            Đã bán: <b className="font-bold text-slate-900">{product.soldCount}</b>
          </span>
          <span className="text-slate-300">•</span>
          <span>
            Còn: <b className="font-bold text-slate-900">{product.stock}</b>
          </span>
        </div>

        {/* Price */}
        <div className="mb-3 flex items-baseline justify-center gap-2">
          <span className="text-[16px] font-bold text-rose-600">
            {formatVND(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatVND(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Action Button */}
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product, 1)}
          className="mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[13px] font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          <span>{product.stock > 0 ? 'Mua ngay' : 'Hết hàng'}</span>
        </button>
      </div>
    </div>
  );
}
