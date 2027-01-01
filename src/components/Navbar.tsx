'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  Gamepad2,
  LayoutDashboard,
  User as UserIcon,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { useTetTheme } from '@/components/tet/TetThemeProvider';
import { formatVND } from '@/lib/format';

const NAV_LINKS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/cay-thue', label: 'Cày thuê' },
  { href: '/vat-pham?cat=physical-fruit', label: 'Trái vật lý' },
  { href: '/vat-pham?cat=gamepass', label: 'Gamepass & Trái VV' },
  { href: '/nap-the', label: 'Nạp thẻ' },
  { href: '/tra-cuu?loai=cay-thue', label: 'Tiến trình cày' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, isHydrated, user } = useShop();
  const { effectsEnabled, toggleEffects } = useTetTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push('/vat-pham');
    } else {
      router.push(`/vat-pham?q=${encodeURIComponent(q)}`);
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D4AF37]/30 bg-[#10090E]/95 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
      {/* Golden Cloud Motif (Họa tiết mây vàng) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-8 h-6 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20px 18px, #D4AF37 6px, transparent 7px), radial-gradient(circle at 36px 14px, #D4AF37 8px, transparent 9px), radial-gradient(circle at 52px 18px, #D4AF37 6px, transparent 7px)',
          backgroundSize: '80px 24px',
          backgroundRepeat: 'repeat-x',
        }}
      />
      {/* Tet Announcement Marquee */}
      <div className="overflow-hidden bg-gradient-to-r from-red-700 via-rose-600 to-amber-600 py-1.5 text-[11.5px] font-medium text-white">
        <div className="animate-marquee gap-10 whitespace-nowrap">
          <span>
            🧧 Chúc Mừng Năm Mới cùng Tigon Shop • Nhập mã <b>BLOX10</b> giảm 10% đơn từ 50.000đ • Hỗ trợ VietQR VietinBank 🏮
          </span>
          <span>
            🌸 Cày thuê Blox Fruits uy tín • Bảo mật Code Backup • Theo dõi tiến trình trực tiếp trên web 🧨
          </span>
          <span>
            🧧 Chúc Mừng Năm Mới cùng Tigon Shop • Nhập mã <b>BLOX10</b> giảm 10% đơn từ 50.000đ • Hỗ trợ VietQR VietinBank 🏮
          </span>
          <span>
            🎅 Cày thuê Blox Fruits uy tín • Bảo mật Code Backup • Theo dõi tiến trình trực tiếp trên web 🎁
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[72rem] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        {/* Brand — Tigon Shop Tết 2027 */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/70 bg-gradient-to-br from-[#A91B25] to-[#5E0C12] text-sm font-black text-[#FFE3A0] shadow-[0_0_14px_rgba(212,175,55,0.3)] transition group-hover:scale-105">
            TG
            <span className="absolute -right-1 -top-1 rounded bg-[#D4AF37] px-1 text-[8px] font-black text-[#10090E]">
              27
            </span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-[-0.01em] text-[#FFE3A0] whitespace-nowrap">
              Tigon <span className="text-[#D4AF37]">Shop</span>
            </span>
            <span className="text-[9px] font-bold tracking-widest text-[#D4AF37]/80">
              XUÂN ĐINH MÙI
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="ml-auto hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap text-[14px] leading-snug transition-colors ${
                  active
                    ? 'font-bold text-[#FFE3A0]'
                    : 'font-medium text-[#F5E6D3]/75 hover:text-[#FFE3A0]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleEffects}
            title="Bật / Tắt hiệu ứng Tết"
            className={`hidden h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold transition sm:inline-flex ${
              effectsEnabled
                ? 'border-[#D4AF37]/60 bg-[#251217] text-[#FFE3A0] hover:border-[#FFE3A0]'
                : 'border-white/15 bg-[#1B0D12] text-[#F5E6D3]/60 hover:text-[#FFE3A0]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="hidden xl:inline">{effectsEnabled ? 'Tết: Bật' : 'Tết: Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('bloxvn:open-search'))}
            aria-label="Mở tìm kiếm nhanh (Ctrl+K)"
            className="hidden h-9 items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-3 text-[13px] text-[#F5E6D3]/80 transition hover:border-[#D4AF37] hover:text-[#FFE3A0] md:inline-flex"
          >
            <Search className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Tìm nhanh...</span>
            <kbd className="rounded border border-[#D4AF37]/30 bg-[#10090E] px-1.5 py-0.5 font-mono text-[10px] text-[#D4AF37]">
              Ctrl K
            </kbd>
          </button>

          <Link
            href="/admin"
            title="Quản trị Admin"
            className={`hidden h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition sm:inline-flex ${
              pathname.startsWith('/admin')
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>

          {isHydrated && user ? (
            <Link
              href="/tai-khoan"
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 text-[13px] font-semibold text-blue-700 transition hover:bg-blue-100 sm:inline-flex"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span className="max-w-[90px] truncate">{user.displayName}</span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-rose-600">
                {formatVND(user.balance)}
              </span>
            </Link>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/dang-nhap?tab=register"
                className="relative inline-flex h-9 min-w-[92px] items-center justify-center whitespace-nowrap rounded-lg border border-amber-300/60 bg-red-600 px-4 text-[13px] font-bold text-amber-100 shadow-xs transition hover:bg-red-700"
              >
                <span>Đăng ký</span>
              </Link>
              <Link
                href="/dang-nhap"
                className="relative inline-flex h-9 min-w-[104px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-300/60 bg-red-600 px-4 text-[13px] font-bold text-amber-100 shadow-xs transition hover:bg-red-700"
              >
                <span>Đăng nhập</span>
              </Link>
            </div>
          )}

          <Link
            href="/gio-hang"
            className="relative inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-blue-700"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {isHydrated && cartCount > 0 && (
              <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-blue-700">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-3 lg:hidden">
          <form onSubmit={handleSearch} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm Gamepass, trái ác quỷ, cày thuê..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={user ? '/tai-khoan' : '/dang-nhap'}
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700"
            >
              <UserIcon className="h-4 w-4" />
              {user ? `Tài khoản (${user.displayName})` : 'Đăng nhập / Đăng ký'}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LayoutDashboard className="h-4 w-4" />
              Quản trị Admin
            </Link>
          </div>
        </div>
      )}

      {/* Tet Lantern String Lights */}
      {effectsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none relative h-4 w-full overflow-hidden"
        >
        <div className="flex w-full items-start justify-between">
          {Array.from({ length: 40 }).map((_, i) => {
            const colors = [
              'bg-red-500 shadow-[0_0_8px_#ef4444]',
              'bg-amber-400 shadow-[0_0_8px_#fbbf24]',
            ];
            const colorClass = colors[i % colors.length];
            const delay = `${(i % 4) * 0.35}s`;
            return (
              <div
                key={i}
                className="relative flex origin-top flex-col items-center animate-[christmas-sway_2.8s_ease-in-out_infinite]"
                style={{ animationDelay: delay }}
              >
                <div className="h-1 w-4 border-b border-emerald-900/40" />
                <span
                  className={`-mt-0.5 h-2.5 w-2 rounded-full ${colorClass} animate-[christmas-twinkle_1.4s_ease-in-out_infinite]`}
                  style={{ animationDelay: delay }}
                />
              </div>
            );
          })}
        </div>
      </div>
      )}
    </header>
  );
}
