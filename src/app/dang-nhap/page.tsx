'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn, UserPlus, Gamepad2, ArrowRight } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function DangNhapPage() {
  const router = useRouter();
  const { setUser, showToast } = useShop();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        tab === 'login'
          ? { username, password }
          : { username, password, displayName, contact };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        return;
      }

      setUser(data.user);
      showToast(
        tab === 'login'
          ? `Chào mừng ${data.user.displayName} quay trở lại!`
          : `Đăng ký thành công tài khoản ${data.user.username}!`
      );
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
            <Gamepad2 className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0]">
            {tab === 'login' ? 'Đăng Nhập Tài Khoản' : 'Đăng Ký Thành Viên'}
          </h1>
          <p className="mt-1 text-xs text-[#F5E6D3]/70">
            Đăng nhập để lưu lịch sử mua hàng & theo dõi tiến trình cày thuê dễ dàng.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl bg-[#1B0D12] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
            }}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'login'
                ? 'bg-[#251217] text-[#FFD36C] shadow-xs'
                : 'text-[#F5E6D3]/80 hover:text-[#FFF0D0]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Đăng nhập</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError('');
            }}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'register'
                ? 'bg-[#251217] text-[#FFD36C] shadow-xs'
                : 'text-[#F5E6D3]/80 hover:text-[#FFF0D0]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Đăng ký</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
              Tên đăng nhập *
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="VD: minhquan_bf (chữ thường, số, _)"
              className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
            />
          </div>

          {tab === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Tên hiển thị
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="VD: Minh Quân"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  SĐT Zalo / Discord (tùy chọn)
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="VD: 0987654321"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
              Mật khẩu *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                tab === 'register' ? 'Tối thiểu 6 ký tự' : 'Nhập mật khẩu...'
              }
              className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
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
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-sm font-semibold text-white transition hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-60"
          >
            <span>
              {loading
                ? 'Đang xử lý...'
                : tab === 'login'
                ? 'Đăng nhập ngay'
                : 'Tạo tài khoản'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 border-t border-[#D4AF37]/20 pt-4 text-center text-xs text-[#F5E6D3]/70">
          Không cần đăng nhập vẫn có thể{' '}
          <Link href="/tra-cuu" className="font-semibold text-[#FFD36C] hover:underline">
            tra cứu đơn theo mã đơn
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
