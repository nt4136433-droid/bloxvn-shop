'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Swords, CreditCard, User } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function MobileBottomBar() {
  const pathname = usePathname();
  const { user } = useShop();

  const items = [
    { href: '/', label: 'Trang chủ', icon: Home },
    { href: '/cay-thue', label: 'Cày thuê', icon: Swords },
    { href: '/nap-the', label: 'Nạp thẻ', icon: CreditCard },
    {
      href: user ? '/tai-khoan' : '/dang-nhap',
      label: user ? 'Tài khoản' : 'Đăng nhập',
      icon: User,
    },
  ];

  return (
    <nav
      aria-label="Điều hướng nhanh trên điện thoại"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ${
                active ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
