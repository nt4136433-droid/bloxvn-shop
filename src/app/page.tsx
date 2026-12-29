'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Trophy,
  Zap,
  ShieldCheck,
  Headphones,
  Sparkles,
  PackageCheck,
  Swords,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import ProductCard from '@/components/ProductCard';
import { formatVND } from '@/lib/format';
import { ProductRarity } from '@/types/shop';

const TOP_DEPOSITORS = [
  { rank: 1, name: 'than****', amount: '2.430.000đ' },
  { rank: 2, name: 'buoi****', amount: '1.791.350đ' },
  { rank: 3, name: 'tuan****', amount: '1.350.000đ' },
  { rank: 4, name: 'zoiv*****', amount: '1.222.000đ' },
  { rank: 5, name: 'apba3*****', amount: '1.120.000đ' },
];

const FRUIT_RARITY_TABS: { id: ProductRarity | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả (41)' },
  { id: 'mythical', label: 'Mythical' },
  { id: 'legendary', label: 'Legendary' },
  { id: 'rare', label: 'Rare' },
  { id: 'uncommon', label: 'Uncommon' },
  { id: 'common', label: 'Common' },
];

export default function HomePage() {
  const { products } = useShop();
  const [fruitRarity, setFruitRarity] = useState<ProductRarity | 'all'>('all');

  // Mục 1: Cày Thuê (riêng biệt — 9 nhóm theo bảng giá menu)
  const boostingProducts = useMemo(
    () => products.filter((p) => p.category === 'boosting'),
    [products]
  );

  // Mục 2: Trái Vật Lý (riêng biệt — full 41 trái Blox Fruits)
  const physicalFruits = useMemo(() => {
    const all = products.filter((p) => p.category === 'physical-fruit');
    if (fruitRarity === 'all') return all;
    return all.filter((p) => p.rarity === fruitRarity);
  }, [products, fruitRarity]);

  // Mục 3: Gamepass & Trái Vĩnh Viễn (riêng biệt)
  const gamepassProducts = useMemo(
    () => products.filter((p) => p.category === 'gamepass'),
    [products]
  );

  return (
    <div className="mx-auto max-w-[72rem] space-y-12 px-4 py-5 sm:px-6 sm:py-6">
      {/* Hero Banner + TOP NẠP (shopjoivn.com style) */}
      <section className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-sky-300/20 blur-2xl" />

          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Blox Fruits Shop • Uy Tín — Chất Lượng — Nhanh Chóng
            </span>
            <h1 className="mt-4 text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">
              Cày Thuê, Trái Vật Lý & Gamepass / Trái VV Blox Fruits
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-[15px]">
              Chia rõ 3 mục riêng biệt: <b>Cày thuê</b> đúng bảng giá menu,{' '}
              <b>Trái vật lý</b> đủ full 41 trái trong Blox Fruits và{' '}
              <b>Gamepass & Trái VV</b> giao Gift siêu tốc qua VietQR!
            </p>
          </div>

          <div className="relative mt-6 flex flex-wrap items-center gap-2">
            <Link
              href="#muc-cay-thue"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-white px-4 text-[13px] font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
            >
              <span>1. Cày thuê</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="#muc-trai-vat-ly"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/35 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              <span>2. Trái vật lý</span>
            </Link>
            <Link
              href="#muc-gamepass"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/35 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              <span>3. Gamepass & Trái VV</span>
            </Link>
          </div>
        </div>

        {/* TOP NẠP Leaderboard */}
        <aside className="top-board-accent relative flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white px-3.5 pb-3.5 pt-3 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5 pt-1">
            <Trophy className="h-[20px] w-[20px] text-blue-600" />
            <h2 className="text-[16px] font-bold tracking-[0.01em] text-slate-900">
              TOP NẠP THÁNG
            </h2>
          </div>

          <ul className="flex-1 divide-y divide-slate-100">
            {TOP_DEPOSITORS.map((row) => (
              <li key={row.rank} className="flex items-center gap-2.5 py-2.5">
                <span
                  className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                    row.rank === 1
                      ? 'bg-blue-600 text-white'
                      : row.rank === 2
                      ? 'bg-rose-100 text-rose-700'
                      : row.rank === 3
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {row.rank}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-slate-700">
                  {row.name}
                </span>
                <span className="text-[13px] font-bold text-slate-900">
                  {row.amount}
                </span>
              </li>
            ))}
          </ul>

          <Link
            href="/gio-hang"
            className="mt-2 flex h-9 w-full items-center justify-center rounded-lg bg-blue-600 text-[13px] font-semibold text-white transition hover:bg-blue-700"
          >
            Nạp Ngay / Thanh Toán
          </Link>
        </aside>
      </section>

      {/* Quick trust strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            icon: Zap,
            title: 'Giao nhanh 5 - 15 phút',
            desc: 'Gift / Trade trực tiếp trong game sau khi thanh toán.',
            color: 'text-blue-600 bg-blue-50',
          },
          {
            icon: ShieldCheck,
            title: 'Bảo hành 100% uy tín',
            desc: 'Robux sạch, cày tay 100%, không script hay hack.',
            color: 'text-emerald-600 bg-emerald-50',
          },
          {
            icon: Headphones,
            title: 'Hỗ trợ Zalo 24/7',
            desc: 'Nếu có thắc mắc, vui lòng liên hệ ngay!',
            color: 'text-rose-600 bg-rose-50',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="glass-card flex items-center gap-3 rounded-lg p-3.5"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-slate-900">
                  {item.title}
                </div>
                <div className="truncate text-xs text-slate-500">{item.desc}</div>
              </div>
            </div>
          );
        })}
      </section>

      {/* =================================================
          MỤC 1: CÀY THUÊ (CHỈ HIỆN 1 THẺ DUY NHẤT BÊN NGOÀI -> BẤM VÀO HIỆN FULL MENU)
          ================================================= */}
      <section id="muc-cay-thue" className="scroll-mt-20">
        <div className="mb-5 text-center">
          <h2 className="text-[clamp(1.25rem,2vw,1.625rem)] font-bold tracking-[-0.02em] text-slate-900">
            Cày Thuê Blox Fruits
          </h2>
          <p className="mt-1.5 text-[14px] text-slate-500">
            Bấm vào mục Cày Thuê bên dưới để xem đầy đủ bảng giá menu dịch vụ.
          </p>
        </div>

        {boostingProducts.length > 0 && (() => {
          const minPrice = Math.min(...boostingProducts.map((i) => i.price));
          const maxPrice = Math.max(...boostingProducts.map((i) => i.price));
          const totalSold = boostingProducts.reduce((sum, i) => sum + i.soldCount, 0);

          return (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              <div className="shop-card group flex min-w-0 flex-col overflow-hidden">
                <Link
                  href="/cay-thue"
                  className="relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-blue-500/20 via-sky-400/15 to-indigo-500/25"
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/85 text-4xl shadow-sm backdrop-blur-sm transition duration-200 group-hover:scale-110">
                      ⚔️
                    </div>
                  </div>
                  <span className="absolute left-2 top-2 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-800 shadow-xs backdrop-blur">
                    Cày Thuê
                  </span>
                  <span className="absolute right-2 top-2 rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    {boostingProducts.length} dịch vụ
                  </span>
                </Link>

                <div className="flex flex-1 flex-col items-center px-3.5 pb-4 pt-3.5 text-center">
                  <Link
                    href="/cay-thue"
                    className="line-clamp-1 text-[15px] font-semibold leading-[1.3] text-slate-900 transition hover:text-blue-600"
                  >
                    Cày Thuê Blox Fruits
                  </Link>

                  <div className="mb-3 mt-1.5 flex w-full items-center justify-center gap-1.5 border-b border-slate-200 pb-2.5 text-[13px] text-slate-500">
                    <PackageCheck className="h-[15px] w-[15px] shrink-0 text-blue-600" />
                    <span>
                      Đã cày: <b className="font-bold text-slate-900">{totalSold}</b>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>
                      Số gói: <b className="font-bold text-slate-900">{boostingProducts.length}</b>
                    </span>
                  </div>

                  <div className="mb-3 text-[15px] font-bold text-rose-600">
                    {formatVND(minPrice)} - {formatVND(maxPrice)}
                  </div>

                  <Link
                    href="/cay-thue"
                    className="mt-auto inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[13px] font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Xem menu cày thuê</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* =================================================
          MỤC 2: TRÁI VẬT LÝ (FULL 41 TRÁI BLOX FRUITS)
          ================================================= */}
      <section id="muc-trai-vat-ly" className="scroll-mt-20">
        <div className="mb-5 text-center">
          <h2 className="text-[clamp(1.25rem,2vw,1.625rem)] font-bold tracking-[-0.02em] text-slate-900">
            Trái Vật Lý (Full Tất Cả Trái Blox Fruits)
          </h2>
          <p className="mt-1.5 text-[14px] text-slate-500">
            Đủ 41 trái từ Common đến Mythical — giao trực tiếp qua bàn Trade tại Sea 2 / Sea 3.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          {FRUIT_RARITY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFruitRarity(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                fruitRarity === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {physicalFruits.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/vat-pham?cat=physical-fruit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 shadow-xs transition hover:border-blue-300 hover:text-blue-600"
          >
            <span>Xem toàn bộ Trái vật lý ({products.filter((p) => p.category === 'physical-fruit').length} trái)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* =================================================
          MỤC 3: GAMEPASS & TRÁI VĨNH VIỄN (TRÁI VV)
          ================================================= */}
      <section id="muc-gamepass" className="scroll-mt-20">
        <div className="mb-5 text-center">
          <h2 className="text-[clamp(1.25rem,2vw,1.625rem)] font-bold tracking-[-0.02em] text-slate-900">
            Gamepass & Trái Vĩnh Viễn (Trái VV)
          </h2>
          <p className="mt-1.5 text-[14px] text-slate-500">
            Gift trực tiếp bằng Robux sạch vào tài khoản Roblox — không cần đưa mật khẩu.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {gamepassProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/vat-pham?cat=gamepass"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 shadow-xs transition hover:border-blue-300 hover:text-blue-600"
          >
            <span>Xem tất cả Gamepass & Trái VV ({gamepassProducts.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Bottom Intro Box */}
      <section className="glass-card rounded-xl p-6 text-center sm:p-8">
        <h3 className="text-base font-bold uppercase tracking-wide text-slate-900 sm:text-lg">
          BloxVN.com — Giao Dịch Tự Động 24/7 — Giá Rẻ & An Toàn
        </h3>
        <p className="mx-auto mt-2.5 max-w-3xl text-[14px] leading-relaxed text-slate-500">
          Chuyên cung cấp full dịch vụ <b>Cày thuê</b> ({formatVND(9000)} →{' '}
          {formatVND(300000)}), đủ 41 <b>Trái vật lý</b> Blox Fruits và{' '}
          <b>Gamepass & Trái VV</b> chính hãng. Quét mã VietQR tự động điền đúng số
          tiền & nội dung đơn hàng — xử lý nhanh chóng, minh bạch!
        </p>
      </section>
    </div>
  );
}
