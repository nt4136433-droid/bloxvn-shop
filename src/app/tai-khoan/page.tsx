'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Wallet,
  LogOut,
  Package,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { formatDateTime, formatVND, ORDER_STATUS_CONFIG } from '@/lib/format';

export default function TaiKhoanPage() {
  const router = useRouter();
  const { user, orders, logoutUser } = useShop();

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) =>
        o.userId === user.id ||
        (user.contact && o.contact.toLowerCase().includes(user.contact.toLowerCase()))
    );
  }, [orders, user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="glass-card rounded-2xl p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <User className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Bạn chưa đăng nhập
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Vui lòng đăng nhập để xem thông tin tài khoản và đơn hàng của bạn.
          </p>
          <Link
            href="/dang-nhap"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <span>Đăng nhập ngay</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logoutUser();
    router.push('/');
  };

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Card */}
        <div className="space-y-4 lg:col-span-4">
          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-slate-900">
                  {user.displayName}
                </h1>
                <div className="font-mono text-xs text-slate-500">
                  @{user.username}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-500">
                  <Wallet className="h-4 w-4 text-blue-600" />
                  Số dư ví
                </span>
                <span className="font-bold text-rose-600">
                  {formatVND(user.balance)}
                </span>
              </div>
              {user.contact && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Liên hệ</span>
                  <span className="font-medium text-slate-800">{user.contact}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Đơn đã đặt</span>
                <span className="font-bold text-slate-900">{myOrders.length}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* User Orders */}
        <div className="lg:col-span-8">
          <div className="glass-card rounded-xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Package className="h-4 w-4 text-blue-600" />
                Lịch sử đơn hàng & Tiến trình cày thuê
              </h2>
              <Link
                href="/tra-cuu?loai=cay-thue"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Tra cứu tất cả →
              </Link>
            </div>

            {myOrders.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-slate-500">
                  Bạn chưa có đơn hàng nào gắn với tài khoản này.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Mua sắm ngay
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myOrders.map((order) => {
                  const isBoosting = order.items.some(
                    (i) => i.category === 'boosting'
                  );
                  const statusLabel = isBoosting
                    ? order.status === 'processing'
                      ? 'Đang cày'
                      : order.status === 'completed'
                      ? 'Đã hoàn thành'
                      : ORDER_STATUS_CONFIG[order.status].label
                    : ORDER_STATUS_CONFIG[order.status].label;

                  return (
                    <Link
                      key={order.id}
                      href={`/tra-cuu?id=${order.id}`}
                      className="block rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-blue-300 hover:bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-blue-600">
                            {order.id}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(order.createdAt)}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-800">
                          {order.status === 'completed' && (
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          )}
                          {statusLabel}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                        <span>
                          {order.items
                            .map((i) => `${i.emoji} ${i.productName} ×${i.quantity}`)
                            .join(', ')}
                        </span>
                        <span className="font-bold text-rose-600">
                          {formatVND(order.total)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
