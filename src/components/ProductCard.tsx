'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, PackageCheck, ShoppingCart } from 'lucide-react';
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
  const outOfStock = product.stock <= 0;

  return (
    <div
      className={`tet-card-glow group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#D4AF37]/40 bg-gradient-to-b from-[#2B1117] to-[#1A0B0F] transition duration-300 hover:-translate-y-0.5 hover:border-[#FFD36C] hover:shadow-[0_0_24px_rgba(212,175,55,0.25)] ${
        outOfStock ? 'opacity-85' : ''
      }`}
    >
      {/* Subtle Golden Cloud & Apricot Blossom Corner Motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-10 h-14 w-14 opacity-25"
        viewBox="0 0 60 60"
        fill="none"
      >
        <path
          d="M60 8 Q45 14 38 28 Q30 18 18 22"
          stroke="#D4AF37"
          strokeWidth="1.2"
        />
        <circle cx="48" cy="14" r="3" fill="#FFD36C" />
        <circle cx="38" cy="28" r="2.2" fill="#FFD36C" />
        <circle cx="24" cy="21" r="2" fill="#D4AF37" />
      </svg>

      {/* 16:9 Thumbnail with Ruby-Black Gradient & Golden Halo */}
      <Link
        href={`/san-pham/${product.id}`}
        className="relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-[#4A0F18] via-[#251217] to-[#12070A]"
      >
        {/* Golden Glow Behind Icon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,211,108,0.28)_0%,rgba(212,175,55,0.08)_45%,transparent_72%)] transition duration-300 group-hover:scale-125"
        />

        <div className="relative z-[1] flex h-full w-full items-center justify-center p-2">
          {fruitImageUrl ? (
            <div
              className={`flex h-[88px] w-[88px] sm:h-24 sm:w-24 items-center justify-center overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#1B0D12]/90 p-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition duration-300 group-hover:scale-105 ${
                outOfStock ? 'grayscale-[40%] opacity-75' : ''
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={fruitImageUrl}
                alt={product.name}
                loading="lazy"
                className="mx-auto block h-full w-full object-contain object-center"
              />
            </div>
          ) : (
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D4AF37]/45 bg-[#251217]/90 text-4xl shadow-[0_6px_18px_rgba(0,0,0,0.45)] backdrop-blur-sm transition duration-300 group-hover:scale-105 ${
                outOfStock ? 'grayscale-[40%] opacity-75' : ''
              }`}
            >
              {product.emoji}
            </div>
          )}
        </div>

        {/* Category tag top-left */}
        <span className="absolute left-2 top-2 z-10 rounded-md border border-[#D4AF37]/40 bg-[#10090E]/85 px-2 py-0.5 text-[10px] font-semibold text-[#FFF0D0] backdrop-blur">
          {CATEGORY_LABELS[product.category]}
        </span>

        {/* Discount badge top-right */}
        {discount > 0 && (
          <span className="absolute right-2 top-2 z-10 rounded-md bg-gradient-to-r from-[#A91B25] to-[#7A1118] px-1.5 py-0.5 text-[10px] font-bold text-[#FFD36C] ring-1 ring-[#D4AF37]/50">
            -{discount}%
          </span>
        )}

        {/* Out of stock or hot badge bottom-left */}
        {outOfStock ? (
          <span className="absolute bottom-2 left-2 z-10 rounded-md border border-rose-400/50 bg-[#10090E]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300">
            Hết hàng
          </span>
        ) : (
          product.badge && (
            <span className="absolute bottom-2 left-2 z-10 rounded-md border border-[#D4AF37]/50 bg-[#10090E]/90 px-1.5 py-0.5 text-[10px] font-semibold text-[#FFD36C]">
              {product.badge}
            </span>
          )
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col items-center px-3.5 pb-4 pt-3.5 text-center">
        <Link
          href={`/san-pham/${product.id}`}
          className="line-clamp-1 text-[15px] font-semibold leading-[1.35] text-[#FFF0D0] transition hover:text-[#FFD36C]"
        >
          {product.name}
        </Link>

        {/* Meta row with gold bottom divider */}
        <div className="mb-3 mt-1.5 flex w-full items-center justify-center gap-1.5 border-b border-[#D4AF37]/20 pb-2.5 text-[13px] text-[#F5E6D3]/70">
          <PackageCheck className="h-[15px] w-[15px] shrink-0 text-[#D4AF37]" />
          <span>
            Đã bán: <b className="font-bold text-[#FFF0D0]">{product.soldCount}</b>
          </span>
          <span className="text-[#D4AF37]/40">•</span>
          <span>
            Còn:{' '}
            <b
              className={`font-bold ${
                outOfStock ? 'text-rose-400' : 'text-[#FFF0D0]'
              }`}
            >
              {product.stock}
            </b>
          </span>
        </div>

        {/* Delivery time indicator distinguishing Gamepass, Physical Fruit & Boosting */}
        <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/20 bg-[#1B0D12] px-2 py-0.5 text-[10.5px] font-medium text-[#D4AF37]">
          <Clock className="h-3 w-3 shrink-0" />
          <span>
            {product.category === 'gamepass'
              ? 'Gift 5 - 15 phút'
              : product.category === 'physical-fruit'
              ? 'Trade 5 - 15 phút'
              : product.deliveryTime}
          </span>
        </div>

        {/* Price */}
        <div className="mb-3 flex items-baseline justify-center gap-2">
          <span className="text-[16px] font-extrabold text-[#FFD36C]">
            {formatVND(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#F5E6D3]/45 line-through">
              {formatVND(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Action Button */}
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(product, 1)}
          className="mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-gradient-to-r from-[#A91B25] via-[#8F151E] to-[#6B0F17] px-3 text-[13px] font-bold text-[#FFF0D0] shadow-[0_4px_12px_rgba(169,27,37,0.35)] transition hover:border-[#FFD36C] hover:from-[#C01E29] hover:to-[#7E121B] disabled:cursor-not-allowed disabled:border-white/10 disabled:from-[#2C1E22] disabled:to-[#211518] disabled:text-[#F5E6D3]/45 disabled:shadow-none"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          <span>{outOfStock ? 'Hết hàng' : 'Mua ngay'}</span>
        </button>
      </div>
    </div>
  );
}
