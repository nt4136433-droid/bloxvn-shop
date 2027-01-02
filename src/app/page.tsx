'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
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
import TetCountdown from '@/components/tet/TetCountdown';

const FRUIT_RARITY_TABS: { id: ProductRarity | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'mythical', label: 'Mythical' },
  { id: 'legendary', label: 'Legendary' },
  { id: 'rare', label: 'Rare' },
  { id: 'uncommon', label: 'Uncommon' },
  { id: 'common', label: 'Common' },
];

export default function HomePage() {
  const { products, isHydrated } = useShop();
  const [fruitRarity, setFruitRarity] = useState<ProductRarity | 'all'>('all');

  // Mục 1: Cày Thuê (riêng biệt — 9 nhóm theo bảng giá menu)
  const boostingProducts = useMemo(
    () => products.filter((p) => p.category === 'boosting'),
    [products]
  );

  // Mục 2: Trái Vật Lý (đếm thực tế từ dữ liệu)
  const allPhysicalFruits = useMemo(
    () => products.filter((p) => p.category === 'physical-fruit'),
    [products]
  );
  const inStockPhysicalFruits = useMemo(
    () => allPhysicalFruits.filter((p) => p.stock > 0),
    [allPhysicalFruits]
  );
  const physicalFruits = useMemo(() => {
    if (fruitRarity === 'all') return inStockPhysicalFruits;
    return inStockPhysicalFruits.filter((p) => p.rarity === fruitRarity);
  }, [inStockPhysicalFruits, fruitRarity]);

  // Mục 3: Gamepass & Trái Vĩnh Viễn (riêng biệt)
  const gamepassProducts = useMemo(
    () => products.filter((p) => p.category === 'gamepass'),
    [products]
  );

  // Giới hạn số thẻ trên trang chủ để gọn gàng, tốc độ tải nhanh
  const featuredFruits = physicalFruits.slice(0, 8);
  const featuredGamepass = gamepassProducts.slice(0, 8);

  return (
    <div className="mx-auto max-w-[72rem] space-y-12 px-4 py-5 sm:px-6 sm:py-6">
      {/* Tết Hải Tặc 2027 Hero Banner */}
      <section>
        <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#5C0E16] via-[#2A0E14] to-[#12070A] p-6 text-[#FFF0D0] shadow-[0_12px_40px_rgba(0,0,0,0.55),0_0_24px_rgba(212,175,55,0.12)] sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FFD36C]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[#A91B25]/35 blur-3xl" />

          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_240px]">
            <div>
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-[#A91B25]/45 px-3 py-1 text-xs font-semibold text-[#FFD36C] backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5" />
                  Tết Hải Tặc 2027 • Xuân Đinh Mùi • Tigon Shop
                </span>
                <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-[-0.02em] text-[#FFF0D0] sm:text-4xl">
                  Cày Thuê, Trái Vật Lý & Gamepass / Trái VV Blox Fruits
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#F5E6D3]/85 sm:text-[15px]">
                  Chia rõ 3 mục riêng biệt: <b className="text-[#FFD36C]">Cày thuê</b> đúng bảng giá menu,{' '}
                  <b className="text-[#FFD36C]">Trái vật lý</b> ({allPhysicalFruits.length} trái trong kho) và{' '}
                  <b className="text-[#FFD36C]">Gamepass & Trái VV</b> giao Gift siêu tốc qua ví!
                </p>
              </div>

              <div className="mt-4">
                <TetCountdown />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Link
                  href="#muc-cay-thue"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B8860B] px-4 text-[13px] font-extrabold text-[#10090E] shadow-sm transition hover:brightness-110"
                >
                  <span>1. Cày thuê</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="#muc-trai-vat-ly"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#251217]/80 px-4 text-[13px] font-semibold text-[#FFE3A0] backdrop-blur transition hover:border-[#D4AF37] hover:bg-[#A91B25]/40"
                >
                  <span>2. Trái vật lý</span>
                </Link>
                <Link
                  href="#muc-gamepass"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#251217]/80 px-4 text-[13px] font-semibold text-[#FFE3A0] backdrop-blur transition hover:border-[#D4AF37] hover:bg-[#A91B25]/40"
                >
                  <span>3. Gamepass & Trái VV</span>
                </Link>
                <Link
                  href="/kham-pha"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#FFD36C]/60 bg-[#3A161F]/90 px-4 text-[13px] font-semibold text-[#FFD36C] backdrop-blur transition hover:border-[#FFD36C] hover:bg-[#A91B25]/50"
                >
                  <span>Khám phá kho báu</span>
                </Link>
              </div>
            </div>

            {/* Tet Hai Tac 2027 Cinematic Card */}
            <div className="hidden flex-col items-center justify-center rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#251217]/95 to-[#10090E]/95 p-5 text-center shadow-[0_0_30px_rgba(212,175,55,0.2)] backdrop-blur-md md:flex">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#D4AF37]">
                TẾT HẢI TẶC 2027
              </div>
              <div className="my-2 text-2xl font-black tracking-tight text-[#FFE3A0]">
                XUÂN ĐINH MÙI
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-[#F5E6D3]">
                <span className="rounded-full border border-[#D4AF37]/40 bg-[#A91B25]/40 px-2.5 py-1">
                  Đèn Lồng
                </span>
                <span className="rounded-full border border-[#D4AF37]/40 bg-[#A91B25]/40 px-2.5 py-1">
                  Hoa Mai
                </span>
                <span className="rounded-full border border-[#D4AF37]/40 bg-[#A91B25]/40 px-2.5 py-1">
                  Pháo Hoa
                </span>
              </div>
              <div className="mt-3 rounded-full border border-[#D4AF37]/50 bg-[#A91B25] px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#FFE3A0]">
                KHAI XUÂN RỰC RỠ 2027
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick trust strip */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            icon: Zap,
            title: 'Giao nhanh 5 - 15 phút',
            desc: 'Gift / Trade trực tiếp trong game sau khi thanh toán.',
            color: 'text-[#FFD36C] bg-[#A91B25]/35 border border-[#D4AF37]/40',
          },
          {
            icon: ShieldCheck,
            title: 'Bảo hành 100% uy tín',
            desc: 'Robux sạch, cày tay 100%, không script hay hack.',
            color: 'text-[#FFD36C] bg-[#A91B25]/35 border border-[#D4AF37]/40',
          },
          {
            icon: Headphones,
            title: 'Liên hệ hỗ trợ',
            desc: 'Nếu có thắc mắc, vui lòng liên hệ ngay!',
            color: 'text-[#FFD36C] bg-[#A91B25]/35 border border-[#D4AF37]/40',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="glass-card flex items-center gap-3 rounded-xl p-3.5"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-[#FFF0D0]">
                  {item.title}
                </div>
                <div className="truncate text-xs text-[#F5E6D3]/70">{item.desc}</div>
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
          <h2 className="text-[clamp(1.25rem,2vw,1.625rem)] font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Cày Thuê Blox Fruits
          </h2>
          <p className="mt-1.5 text-[14px] text-[#F5E6D3]/70">
            Bấm vào mục Cày Thuê bên dưới để xem đầy đủ bảng giá menu dịch vụ.
          </p>
        </div>

        {boostingProducts.length > 0 && (() => {
          const minPrice = Math.min(...boostingProducts.map((i) => i.price));
          const maxPrice = Math.max(...boostingProducts.map((i) => i.price));
          const totalSold = boostingProducts.reduce((sum, i) => sum + i.soldCount, 0);

          return (
            <div className="shop-card tet-card-glow group overflow-hidden">
              <div className="grid items-stretch md:grid-cols-[280px_1fr]">
                <Link
                  href="/cay-thue"
                  className="relative flex aspect-video items-center justify-center overflow-hidden bg-gradient-to-br from-[#4A0F18] via-[#251217] to-[#12070A] md:aspect-auto"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(255,211,108,0.28)_0%,transparent_70%)] transition duration-300 group-hover:scale-125"
                  />
                  <div className="relative z-[1] flex h-20 w-20 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#251217]/90 text-5xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition duration-200 group-hover:scale-110">
                    ⚔️
                  </div>
                  <span className="absolute left-3 top-3 rounded-md border border-[#D4AF37]/40 bg-[#10090E]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF0D0]">
                    Cày Thuê
                  </span>
                  <span className="absolute right-3 top-3 rounded-md bg-gradient-to-r from-[#A91B25] to-[#6B0F17] px-2 py-0.5 text-[11px] font-bold text-[#FFD36C] ring-1 ring-[#D4AF37]/50">
                    {boostingProducts.length} dịch vụ
                  </span>
                </Link>

                <div className="flex flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href="/cay-thue"
                        className="text-lg font-bold text-[#FFF0D0] transition hover:text-[#FFD36C] sm:text-xl"
                      >
                        Cày Thuê Blox Fruits (Full Menu 9 Nhóm)
                      </Link>
                      <span className="text-base font-extrabold text-[#FFD36C] sm:text-lg">
                        {formatVND(minPrice)} - {formatVND(maxPrice)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#F5E6D3]/75">
                      Đầy đủ dịch vụ: Cày Beli / Fragments, Kiếm (CDK, Tushita, Yama, Mỏ Neo, Fox Lamp), Săn Bounty, Tộc Rồng (Draco), Melee, Trái V2, Mũ Rip & Thông thạo.
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/20 pt-3.5">
                    <div className="flex items-center gap-2 text-xs text-[#F5E6D3]/70">
                      <PackageCheck className="h-4 w-4 text-[#D4AF37]" />
                      <span>
                        Đã cày: <b className="text-[#FFF0D0]">{totalSold}</b> lượt •{' '}
                        <b className="text-[#FFF0D0]">{boostingProducts.length}</b> gói dịch vụ
                      </span>
                    </div>
                    <Link
                      href="/cay-thue"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4AF37]/60 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] px-5 text-[13px] font-bold text-[#FFF0D0] shadow-[0_4px_14px_rgba(169,27,37,0.4)] transition hover:border-[#FFD36C] hover:from-[#C01E29] hover:to-[#7E121B]"
                    >
                      <Swords className="h-3.5 w-3.5 text-[#FFD36C]" />
                      <span>Xem menu cày thuê</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* =================================================
          MỤC 2: TRÁI VẬT LÝ (LẤY SỐ LƯỢNG THỰC TẾ)
          ================================================= */}
      <section id="muc-trai-vat-ly" className="scroll-mt-20">
        <div className="mb-5 text-center">
          <h2 className="text-[clamp(1.25rem,2vw,1.625rem)] font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Trái Vật Lý ({inStockPhysicalFruits.length}/{allPhysicalFruits.length} trái đang còn hàng)
          </h2>
          <p className="mt-1.5 text-[14px] text-[#F5E6D3]/70">
            Giao trực tiếp qua bàn Trade tại Sea 2 / Sea 3 • Thời gian giao: 5 – 15 phút.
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
                  ? 'border border-[#FFD36C] bg-gradient-to-r from-[#A91B25] to-[#6B0F17] text-[#FFD36C] shadow-[0_0_12px_rgba(212,175,55,0.2)]'
                  : 'border border-[#D4AF37]/30 bg-[#251217] text-[#F5E6D3]/80 hover:border-[#D4AF37] hover:text-[#FFF0D0]'
              }`}
            >
              {tab.id === 'all' ? `Tất cả (${inStockPhysicalFruits.length})` : tab.label}
            </button>
          ))}
        </div>

        {!isHydrated ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-xl border border-[#D4AF37]/20 bg-[#251217]"
              />
            ))}
          </div>
        ) : featuredFruits.length === 0 ? (
          <div className="glass-card rounded-xl py-10 text-center">
            <p className="text-sm font-semibold text-[#FFF0D0]">
              Hiện tại chưa có trái vật lý nào còn hàng trong mục này.
            </p>
            <p className="mt-1 text-xs text-[#F5E6D3]/70">
              Vui lòng quay lại sau hoặc liên hệ hỗ trợ để đặt trước.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {featuredFruits.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-5 text-center">
          <Link
            href="/vat-pham?cat=physical-fruit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#251217] px-4 text-[13px] font-semibold text-[#FFF0D0] transition hover:border-[#FFD36C] hover:text-[#FFD36C]"
          >
            <span>Xem toàn bộ Trái vật lý ({allPhysicalFruits.length} trái)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* =================================================
          MỤC 3: GAMEPASS & TRÁI VĨNH VIỄN (TRÁI VV)
          ================================================= */}
      <section id="muc-gamepass" className="scroll-mt-20">
        <div className="mb-5 text-center">
          <h2 className="text-[clamp(1.25rem,2vw,1.625rem)] font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Gamepass & Trái Vĩnh Viễn (Trái VV)
          </h2>
          <p className="mt-1.5 text-[14px] text-[#F5E6D3]/70">
            Gift trực tiếp bằng Robux sạch vào tài khoản Roblox — không cần mật khẩu • 5 – 15 phút.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {featuredGamepass.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/vat-pham?cat=gamepass"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#251217] px-4 text-[13px] font-semibold text-[#FFF0D0] transition hover:border-[#FFD36C] hover:text-[#FFD36C]"
          >
            <span>Xem tất cả Gamepass & Trái VV ({gamepassProducts.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Hướng dẫn mua hàng 3 bước */}
      <section className="glass-card rounded-2xl p-6 sm:p-8">
        <h3 className="mb-5 text-center text-base font-bold uppercase tracking-wide text-[#FFD36C] sm:text-lg">
          Hướng Dẫn Mua Hàng Tại Tigon Shop
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Đăng nhập & Nạp ví',
              desc: 'Đăng ký tài khoản và nạp tiền qua thẻ cào hoặc VietQR để cộng số dư vào ví.',
            },
            {
              step: '02',
              title: 'Chọn sản phẩm / gói cày',
              desc: 'Chọn Trái Vật Lý, Gamepass hoặc dịch vụ Cày Thuê và điền chính xác tên Roblox.',
            },
            {
              step: '03',
              title: 'Nhận hàng & Theo dõi',
              desc: 'Thanh toán tự động bằng ví và theo dõi tiến trình trực tiếp tại mục Tra cứu.',
            },
          ].map((s) => (
            <div
              key={s.step}
              className="rounded-xl border border-[#D4AF37]/25 bg-[#1B0D12] p-4 text-center"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-[#A91B25] to-[#6B0F17] text-xs font-black text-[#FFD36C] ring-1 ring-[#D4AF37]/50">
                {s.step}
              </span>
              <div className="mt-2.5 text-sm font-bold text-[#FFF0D0]">
                {s.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#F5E6D3]/70">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Intro Box */}
      <section className="glass-card rounded-xl p-6 text-center sm:p-8">
        <h3 className="text-base font-bold uppercase tracking-wide text-[#FFD36C] sm:text-lg">
          🏮 Tigon Shop — Xuân Đinh Mùi 2027 — Liên Hệ Hỗ Trợ 🧨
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
