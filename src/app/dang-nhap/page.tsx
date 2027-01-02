'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn, ArrowRight } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function DangNhapPage() {
  const router = useRouter();
  const { setUser, showToast } = useShop();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        return;
      }

      setUser(data.user);
      showToast(`Chào mừng ${data.user.displayName} quay trở lại!`);
      router.push('/tai-khoan');
    } catch {
      setError('Không thể kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="glass-card overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#3A161F] text-[#FFD36C]">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Đăng Nhập Tài Khoản
          </h1>
          <p className="mt-1 text-xs text-[#F5E6D3]/70">
            Đăng nhập để lưu lịch sử mua hàng & theo dõi tiến trình cày thuê dễ dàng.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <div>
            <label htmlFor="login-username" className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
              Tên đăng nhập *
            </label>
            <input
              id="login-username"
              autoComplete="username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="VD: minhquan_bf"
              className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:bg-[#251217] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
              Mật khẩu *
            </label>
            <input
              id="login-password"
              autoComplete="current-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu..."
              className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:bg-[#251217] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-[#3A1219] px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] text-sm font-semibold text-[#FFF0D0] transition hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-60"
          >
            <span>{loading ? 'Đang xử lý...' : 'Đăng nhập ngay'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 space-y-2 border-t border-[#D4AF37]/20 pt-4 text-center text-xs text-[#F5E6D3]/70">
          <p>
            Chưa có tài khoản?{' '}
            <Link href="/dang-ky" className="font-semibold text-[#FFD36C] hover:underline">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
