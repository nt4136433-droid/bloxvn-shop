'use client';

import React, { useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Package,
  ShoppingCart,
  TrendingUp,
  Clock,
  X,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import {
  CATEGORY_LABELS,
  formatDateTime,
  formatVND,
} from '@/lib/format';
import {
  GameId,
  OrderStatus,
  Product,
  ProductCategory,
  ProductRarity,
} from '@/types/shop';
import SepayAdminPanel from '@/components/admin/SepayAdminPanel';

const DEMO_ADMIN_PASSWORD = 'admin';

const EMPTY_PRODUCT_FORM = {
  id: '',
  game: 'blox-fruits' as GameId,
  name: '',
  shortDesc: '',
  description: '',
  category: 'gamepass' as ProductCategory,
  rarity: 'mythical' as ProductRarity,
  price: 99000,
  originalPrice: 130000,
  stock: 10,
  deliveryTime: '5 - 15 phút',
  emoji: '🔥',
  badge: '',
  featured: true,
  requiresAccount: false,
};

export default function AdminPage() {
  const {
    products,
    orders,
    updateOrderStatus,
    deleteOrder,
    addProduct,
    updateProduct,
    deleteProduct,
    refreshOrders,
    refreshProducts,
  } = useShop();

  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'sepay'>('orders');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);

  const purchaseOrders = useMemo(
    () => orders.filter((o) => !o.id.toUpperCase().startsWith('TOPUP')),
    [orders]
  );

  const stats = useMemo(() => {
    const completedRevenue = purchaseOrders
      .filter((o) => o.status === 'completed')
      .reduce((sum, o) => sum + o.total, 0);
    const pendingCount = purchaseOrders.filter((o) => o.status === 'pending').length;
    return {
      completedRevenue,
      totalOrders: purchaseOrders.length,
      pendingCount,
      totalProducts: products.length,
    };
  }, [purchaseOrders, products]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === DEMO_ADMIN_PASSWORD || password.trim() === 'admin123') {
      setAuthed(true);
      setAuthError('');
    } else {
      setAuthError('Sai mật khẩu! Mật khẩu demo là: admin (hoặc admin123)');
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT_FORM);
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingId(product.id);
    setForm({
      id: product.id,
      game: product.game || 'blox-fruits',
      name: product.name,
      shortDesc: product.shortDesc,
      description: product.description,
      category: product.category,
      rarity: product.rarity,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      stock: product.stock,
      deliveryTime: product.deliveryTime,
      emoji: product.emoji,
      badge: product.badge || '',
      featured: Boolean(product.featured),
      requiresAccount: Boolean(product.requiresAccount),
    });
    setShowModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const existing = editingId ? products.find((p) => p.id === editingId) : null;
    const gradientMap: Record<ProductCategory, string> = {
      gamepass: 'from-emerald-500/20 via-cyan-500/15 to-blue-500/20',
      'physical-fruit': 'from-rose-500/25 via-pink-400/15 to-purple-500/25',
      boosting: 'from-blue-500/20 via-sky-400/15 to-indigo-500/20',
    };

    const payload: Product = {
      id: editingId || `${form.category}-${Date.now().toString(36)}`,
      game: form.game,
      name: form.name.trim(),
      shortDesc: form.shortDesc.trim() || 'Sản phẩm Roblox chất lượng, giao nhanh.',
      description:
        form.description.trim() ||
        form.shortDesc.trim() ||
        'Giao dịch nhanh chóng, bảo hành 100% tại BloxVN.',
      category: form.category,
      rarity: form.rarity,
      price: Number(form.price) || 0,
      originalPrice: Number(form.originalPrice) || undefined,
      stock: Number(form.stock) || 0,
      soldCount: existing ? existing.soldCount : 0,
      deliveryTime: form.deliveryTime.trim() || '5 - 15 phút',
      emoji: form.emoji.trim() || '🎁',
      accentGradient: existing ? existing.accentGradient : gradientMap[form.category],
      badge: form.badge.trim() || undefined,
      featured: form.featured,
      requiresAccount: form.requiresAccount,
      features: existing
        ? existing.features
        : [
            'Giao nhanh trong game',
            'Bảo hành uy tín 100%',
            'Hỗ trợ 24/7 qua Zalo/Discord',
          ],
      createdAt: existing ? existing.createdAt : new Date().toISOString(),
    };

    if (editingId) {
      await updateProduct(payload);
    } else {
      await addProduct(payload);
    }
    setShowModal(false);
  };

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass-card rounded-xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#FFD36C]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#FFF0D0]">Quản Trị Admin</h1>
          <p className="mt-1.5 text-xs text-[#F5E6D3]/70">
            Đăng nhập để quản lý đơn hàng và kho sản phẩm.
            <br />
            Mật khẩu demo: <span className="font-mono font-bold text-[#FFD36C]">admin</span>
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu quản trị..."
              className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3.5 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
            />
            {authError && <p className="text-xs text-[#FFD36C]">{authError}</p>}
            <button
              type="submit"
              className="h-10 w-full rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-sm font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
            >
              Đăng nhập Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Bảng Điều Khiển Quản Trị (Admin)
          </h1>
          <p className="mt-1 text-xs text-[#F5E6D3]/70">
            Kết nối trực tiếp Database (Prisma + SQLite) — đồng bộ tức thì với cửa hàng.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              refreshOrders();
              refreshProducts();
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-3 text-xs font-semibold text-[#F5E6D3] hover:bg-[#1B0D12]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Tải lại từ DB
          </button>
          <button
            type="button"
            onClick={() => setAuthed(false)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-3 text-xs font-semibold text-[#FFD36C] hover:bg-[#3A1219]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#F5E6D3]/70">
            <span>Doanh thu hoàn thành</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-600">
            {formatVND(stats.completedRevenue)}
          </div>
        </div>
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#F5E6D3]/70">
            <span>Tổng đơn hàng</span>
            <ShoppingCart className="h-4 w-4 text-[#FFD36C]" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#FFF0D0]">
            {stats.totalOrders}
          </div>
        </div>
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#F5E6D3]/70">
            <span>Đơn chờ xác nhận</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-amber-600">
            {stats.pendingCount}
          </div>
        </div>
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-[#F5E6D3]/70">
            <span>Sản phẩm / Dịch vụ</span>
            <Package className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-[#FFF0D0]">
            {stats.totalProducts}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/30 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'orders'
                ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white'
                : 'border border-[#D4AF37]/30 bg-[#251217] text-[#F5E6D3]/80 hover:bg-[#1B0D12]'
            }`}
          >
            Quản lý Đơn hàng ({purchaseOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'products'
                ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white'
                : 'border border-[#D4AF37]/30 bg-[#251217] text-[#F5E6D3]/80 hover:bg-[#1B0D12]'
            }`}
          >
            Quản lý Sản phẩm ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sepay')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'sepay'
                ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white'
                : 'border border-[#D4AF37]/30 bg-[#251217] text-[#F5E6D3]/80 hover:bg-[#1B0D12]'
            }`}
          >
            Thanh toán SePay
          </button>
        </div>

        {activeTab === 'products' && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-3.5 text-xs font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
          >
            <Plus className="h-4 w-4" />
            Thêm sản phẩm mới
          </button>
        )}
      </div>

      {/* Orders Table */}
      {activeTab === 'sepay' && <SepayAdminPanel />}

      {activeTab === 'orders' && (
        <div className="glass-card mt-5 overflow-x-auto rounded-xl">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[#D4AF37]/30 bg-[#1B0D12] text-xs font-semibold uppercase text-[#F5E6D3]/70">
              <tr>
                <th className="px-4 py-3">Mã đơn</th>
                <th className="px-4 py-3">Khách hàng / Roblox</th>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Tổng tiền</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchaseOrders.map((order) => {
                const selectStyle =
                  order.status === 'completed'
                    ? 'border-emerald-500/40 bg-[#1D2B1F] text-emerald-700'
                    : order.status === 'processing'
                    ? 'border-[#D4AF37]/40 bg-[#3A161F] text-blue-700'
                    : order.status === 'cancelled'
                    ? 'border-rose-500/40 bg-[#3A1219] text-rose-200'
                    : 'border-[#D4AF37]/45 bg-[#2D2111] text-amber-700';

                return (
                  <tr key={order.id} className="hover:bg-[#1B0D12]/70">
                    <td className="px-4 py-3 align-top">
                      <div className="font-mono text-xs font-bold text-[#FFD36C]">
                        {order.id}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {formatDateTime(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="font-semibold text-[#FFF0D0]">
                        {order.customerName}
                      </div>
                      <div className="text-xs text-[#F5E6D3]/70">{order.contact}</div>
                      <div className="font-mono text-[11px] text-[#FFD36C]">
                        @{order.robloxUsername}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <ul className="space-y-1 text-xs text-[#F5E6D3]">
                        {order.items.map((item, idx) => (
                          <li key={idx}>
                            {item.emoji} {item.productName}{' '}
                            <span className="text-slate-400">×{item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-3 align-top font-bold text-[#FFD36C]">
                      {formatVND(order.total)}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4AF37]/40 bg-[#3A161F]/70 px-2 py-1 text-xs font-semibold text-blue-700">
                            <input
                              type="checkbox"
                              checked={order.status === 'processing'}
                              onChange={(e) =>
                                updateOrderStatus(
                                  order.id,
                                  e.target.checked ? 'processing' : 'pending'
                                )
                              }
                              className="accent-blue-600"
                            />
                            <span>Đang cày</span>
                          </label>

                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-emerald-500/40 bg-[#1D2B1F]/70 px-2 py-1 text-xs font-semibold text-emerald-700">
                            <input
                              type="checkbox"
                              checked={order.status === 'completed'}
                              onChange={(e) =>
                                updateOrderStatus(
                                  order.id,
                                  e.target.checked ? 'completed' : 'processing'
                                )
                              }
                              className="accent-emerald-600"
                            />
                            <span>Đã hoàn thành</span>
                          </label>
                        </div>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold focus:outline-none ${selectStyle}`}
                        >
                          <option value="pending">Chờ xác nhận</option>
                          <option value="processing">Đang cày / Đang xử lý</option>
                          <option value="completed">Đã hoàn thành</option>
                          <option value="cancelled">Đã hủy</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => deleteOrder(order.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-[#3A1219] hover:text-[#FFD36C]"
                        title="Xóa đơn"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Products Table */}
      {activeTab === 'products' && (
        <div className="glass-card mt-5 overflow-x-auto rounded-xl">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#D4AF37]/30 bg-[#1B0D12] text-xs font-semibold uppercase text-[#F5E6D3]/70">
              <tr>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Mục</th>
                <th className="px-4 py-3">Giá bán</th>
                <th className="px-4 py-3">Hiển thị (Kho)</th>
                <th className="px-4 py-3">Đã bán</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-[#1B0D12]/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1B0D12] text-xl">
                        {product.emoji}
                      </span>
                      <div>
                        <div className="font-semibold text-[#FFF0D0]">
                          {product.name}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#F5E6D3]/70">
                          {product.deliveryTime}
                        </div>
                      </div>
                    </div>
                  </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#FFD36C]">
                      {CATEGORY_LABELS[product.category]}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#FFD36C]">
                      {formatVND(product.price)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#F5E6D3]">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D4AF37]/30 bg-[#1B0D12] px-2 py-1 font-semibold">
                        <input
                          type="checkbox"
                          checked={product.stock > 0}
                          onChange={(e) =>
                            updateProduct({
                              ...product,
                              stock: e.target.checked ? 10 : 0,
                            })
                          }
                          className="accent-blue-600"
                        />
                        <span
                          className={
                            product.stock > 0 ? 'text-emerald-700' : 'text-slate-400'
                          }
                        >
                          {product.stock > 0
                            ? `Hiện (${product.stock})`
                            : 'Đang ẩn (0)'}
                        </span>
                      </label>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#F5E6D3]">
                      {product.soldCount}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-[#3A161F] hover:text-[#FFD36C]"
                          title="Sửa"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(product.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-[#3A1219] hover:text-[#FFD36C]"
                          title="Xóa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D4AF37]/30 bg-[#251217] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#FFF0D0]">
                {editingId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1B0D12] hover:text-[#F5E6D3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-sm">
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Tên sản phẩm *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Emoji
                  </label>
                  <input
                    type="text"
                    value={form.emoji}
                    onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-center text-lg text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Mục
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ProductCategory })
                    }
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  >
                    <option value="gamepass">Gamepass & Trái VV</option>
                    <option value="physical-fruit">Trái Vật Lý</option>
                    <option value="boosting">Cày Thuê</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Độ hiếm
                  </label>
                  <select
                    value={form.rarity}
                    onChange={(e) =>
                      setForm({ ...form, rarity: e.target.value as ProductRarity })
                    }
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  >
                    <option value="mythical">Mythical</option>
                    <option value="legendary">Legendary</option>
                    <option value="rare">Rare</option>
                    <option value="uncommon">Uncommon</option>
                    <option value="common">Common</option>
                    <option value="service">Dịch vụ</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Giá bán (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Giá gốc (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm({ ...form, originalPrice: Number(e.target.value) })
                    }
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Tồn kho
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Thời gian giao
                  </label>
                  <input
                    type="text"
                    value={form.deliveryTime}
                    onChange={(e) =>
                      setForm({ ...form, deliveryTime: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                    Nhãn nổi bật
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="VD: HOT, MỚI..."
                    className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                  Mô tả ngắn
                </label>
                <input
                  type="text"
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#F5E6D3]">
                  Mô tả chi tiết
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 py-2 text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs text-[#F5E6D3]/80">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-blue-600"
                  />
                  Hiển thị nổi bật
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.requiresAccount}
                    onChange={(e) =>
                      setForm({ ...form, requiresAccount: e.target.checked })
                    }
                    className="accent-blue-600"
                  />
                  Dịch vụ cày thuê (cần tài khoản)
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#D4AF37]/30 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-4 py-2 text-xs font-semibold text-[#F5E6D3] hover:bg-[#1B0D12]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-5 py-2 text-xs font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
                >
                  {editingId ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
