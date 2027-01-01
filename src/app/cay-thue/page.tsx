'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Swords,
  Lock,
  CheckCircle2,
  ArrowRight,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { BOOSTING_GROUPS } from '@/data/products';
import ProductCard from '@/components/ProductCard';
import RobloxUserLookup from '@/components/RobloxUserLookup';
import { formatVND, generateOrderId } from '@/lib/format';
import { PaymentMethod } from '@/types/shop';

function CayThueContent() {
  const { products, createOrder, addToCart, user } = useShop();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialNhom = searchParams.get('nhom') || 'all';
  const [subCat, setSubCat] = useState<string>(initialNhom);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedPackages = useMemo(
    () => products.filter((p) => selectedIds.includes(p.id)),
    [products, selectedIds]
  );

  const selectedTotal = useMemo(
    () => selectedPackages.reduce((sum, p) => sum + p.price, 0),
    [selectedPackages]
  );

  const handleAddSelectedToCart = () => {
    if (selectedPackages.length === 0) return;
    selectedPackages.forEach((p) => addToCart(p, 1));
    setSelectedIds([]);
    router.push('/gio-hang');
  };

  const boostingList = useMemo(() => {
    const all = products.filter(
      (p) => p.category === 'boosting' || p.requiresAccount
    );
    if (subCat === 'all') return all;
    return all.filter((p) => p.subCategory === subCat);
  }, [products, subCat]);

  const [selectedProductId, setSelectedProductId] = useState<string>(
    boostingList[0]?.id || 'boost-25m-beli'
  );
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [contact, setContact] = useState(user?.contact || '');
  const [robloxUsername, setRobloxUsername] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  const selectedProduct = useMemo(
    () =>
      products.find((p) => p.id === selectedProductId) ||
      boostingList[0] ||
      products[0],
    [products, selectedProductId, boostingList]
  );

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!customerName.trim() || !contact.trim() || !robloxUsername.trim()) {
      setFormError(
        'Vui lòng điền đầy đủ Họ tên, Zalo/Discord liên hệ và Tên tài khoản Roblox.'
      );
      return;
    }
    if (!selectedProduct) return;

    const orderId = generateOrderId();
    const saved = await createOrder({
      id: orderId,
      customerName: customerName.trim(),
      contact: contact.trim(),
      robloxUsername: robloxUsername.trim(),
      note: note.trim() || undefined,
      paymentMethod: 'bank_qr',
      discountAmount: 0,
      subtotal: selectedProduct.price,
      total: selectedProduct.price,
      status: 'pending',
      items: [
        {
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          game: selectedProduct.game,
          price: selectedProduct.price,
          quantity: 1,
          category: selectedProduct.category,
          emoji: selectedProduct.emoji,
          note: note.trim() || undefined,
        },
      ],
      createdAt: new Date().toISOString(),
    });
    if (saved) {
      router.push(`/tra-cuu?id=${saved.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-[#D4AF37]/30 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-sm sm:p-8">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#251217]/15 px-3 py-1 text-xs font-semibold text-blue-100">
            <Swords className="h-3.5 w-3.5" />
            Dịch Vụ Cày Thuê Blox Fruits • Cày Tay 100%
          </div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            Bảng Giá Cày Thuê & Up Tộc V4 Blox Fruits
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
            Nhận cày Level 1 → Max, Sea 2 → Sea 3, Up Tộc V4 Full Gear, lấy Cursed Dual Katana,
            Soul Guitar, Sanguine Art và kéo Raid Awake. Không dùng script, bảo mật tuyệt đối tài khoản.
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-blue-100">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Cam kết không tool/hack
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-sky-400" />
              Khuyến nghị bật PIN bảo mật
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-400" />
              Hoàn tiền nếu quá hạn
            </span>
            <Link
              href="/tra-cuu?loai=cay-thue"
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#251217] px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs transition hover:bg-[#3A161F]"
            >
              <span>Xem tiến trình cày thuê</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Important Boosting Notice Box */}
      <div className="mt-6 rounded-xl border-2 border-rose-300 bg-[#251217] p-5 shadow-xs sm:p-6">
        <div className="text-sm font-extrabold uppercase text-[#FFD36C] sm:text-base">
          ⚠️ LƯU Ý QUAN TRỌNG (BẮT BUỘC 100%)
        </div>

        <ul className="mt-3 space-y-1.5 text-[13px] font-medium leading-relaxed text-[#FFF0D0] sm:text-sm">
          <li>
            🔑 Tài khoản phải có <b>CODE BACKUP (mã dự phòng)</b> thì shop mới đăng nhập và cày được.
          </li>
          <li>
            ❌ Không có mã dự phòng → shop không thể vào acc.
          </li>
          <li>
            🎥 Hướng dẫn lấy mã:{' '}
            <a
              href="https://youtu.be/zO7jFjIjLHE"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#FFD36C] underline hover:text-blue-700"
            >
              https://youtu.be/zO7jFjIjLHE
            </a>
          </li>
          <li>
            👉 Nếu bạn đã lỡ đặt đơn nhưng chưa có mã dự phòng thì shop sẽ hủy đơn và hoàn tiền 100%.
          </li>
        </ul>

        <ul className="mt-4 space-y-1.5 border-t border-[#D4AF37]/20 pt-4 text-[13px] font-semibold leading-relaxed text-[#FFF0D0] sm:text-sm">
          <li>
            🚫 Đang cày mà khách vào acc →{' '}
            <span className="font-extrabold text-[#FFD36C]">
              &ldquo;HỦY ĐƠN KHÔNG HOÀN TIỀN&rdquo;
            </span>
          </li>
          <li>
            🔒 Đang cày mà khách đổi mật khẩu →{' '}
            <span className="font-extrabold text-[#FFD36C]">
              &ldquo;HỦY ĐƠN KHÔNG HOÀN TIỀN&rdquo;
            </span>
          </li>
          <li>
            📌 Đơn bị hủy vì 2 lý do trên sẽ tính là{' '}
            <span className="font-extrabold text-[#FFD36C]">
              &ldquo;HOÀN THÀNH ĐƠN&rdquo;
            </span>
          </li>
          <li>
            ⛔ Acc bị giới hạn 3 tiếng →{' '}
            <span className="font-extrabold text-[#FFD36C]">
              &ldquo;HỦY ĐƠN KHÔNG HOÀN TIỀN&rdquo;
            </span>
          </li>
        </ul>

        <div className="mt-4 border-t border-[#D4AF37]/20 pt-3.5 text-[13px] font-semibold text-[#FFF0D0] sm:text-sm">
          <div>⏳ Thời gian hoàn thành:</div>
          <div className="mt-1 text-[#F5E6D3]">Đơn thông thường: 24–72h</div>
          <div className="text-[#F5E6D3]">Đơn To: Sẽ lâu hơn tùy vào đơn</div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubCat('all')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            subCat === 'all'
              ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white shadow-xs'
              : 'border border-[#D4AF37]/30 bg-[#251217] text-[#F5E6D3]/80 hover:bg-[#1B0D12] hover:text-[#FFF0D0]'
          }`}
        >
          Tất cả dịch vụ
        </button>
        {BOOSTING_GROUPS.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => setSubCat(sub.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              subCat === sub.id
                ? 'bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 text-white shadow-xs'
                : 'border border-[#D4AF37]/30 bg-[#251217] text-[#F5E6D3]/80 hover:bg-[#1B0D12] hover:text-[#FFF0D0]'
            }`}
          >
            {sub.emoji} {sub.label}
          </button>
        ))}
      </div>

      {/* Multi-select quick bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#3A161F]/70 px-4 py-3">
        <div className="text-xs text-[#F5E6D3]">
          {selectedPackages.length === 0 ? (
            <span>
              💡 Mẹo: Tick vào ô <b>Chọn</b> trên các gói bên dưới để gộp nhiều dịch vụ cày thuê cùng lúc.
            </span>
          ) : (
            <span>
              Đã chọn <b className="text-blue-700">{selectedPackages.length} gói</b> • Tổng:{' '}
              <b className="text-[#FFD36C]">{formatVND(selectedTotal)}</b>
            </span>
          )}
        </div>
        {selectedPackages.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-lg border border-[#D4AF37]/30 bg-[#251217] px-3 py-1.5 text-xs font-semibold text-[#F5E6D3]/80 hover:bg-[#1B0D12]"
            >
              Bỏ chọn
            </button>
            <button
              type="button"
              onClick={handleAddSelectedToCart}
              className="rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-3.5 py-1.5 text-xs font-semibold text-white hover:from-[#C01E29] hover:to-[#7E121B]"
            >
              Thêm {selectedPackages.length} gói vào giỏ & Thanh toán
            </button>
          </div>
        )}
      </div>

      {/* Grid of Boosting Packages */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {boostingList.map((product) => {
          const isChecked = selectedIds.includes(product.id);
          return (
            <div key={product.id} className="relative">
              <label className="absolute right-2 top-2 z-10 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#D4AF37]/30 bg-[#251217]/95 px-2 py-1 text-[11px] font-semibold text-[#F5E6D3] shadow-xs backdrop-blur">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleSelect(product.id)}
                  className="accent-blue-600"
                />
                <span>Chọn</span>
              </label>
              <ProductCard product={product} />
            </div>
          );
        })}
      </div>

      {/* Quick Booking Form + Safety Rules */}
      <div id="quy-trinh" className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-xl p-6 lg:col-span-7">
          <h2 className="text-xl font-bold tracking-[-0.02em] text-[#FFF0D0]">
            Đặt Nhanh Dịch Vụ Cày Thuê
          </h2>
          <p className="mt-1 text-xs text-[#F5E6D3]/70">
            Nhân viên sẽ liên hệ Zalo/Discord để xác nhận và nhận tài khoản an toàn.
          </p>

          <form onSubmit={handleQuickSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                Chọn gói dịch vụ
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
              >
                {products
                  .filter((p) => p.category === 'boosting' || p.requiresAccount)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.emoji} {p.name} — {formatVND(p.price)}
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Họ tên / Biệt danh *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="VD: Minh Quân"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  SĐT Zalo / Discord *
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="VD: 0987654321"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Tên nhân vật (Username Roblox) *
                </label>
                <input
                  type="text"
                  value={robloxUsername}
                  onChange={(e) => setRobloxUsername(e.target.value)}
                  placeholder="VD: ProBloxVN_99"
                  className="h-10 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
                />
                <RobloxUserLookup
                  username={robloxUsername}
                  onVerified={(canonical) => setRobloxUsername(canonical)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                  Thanh toán bằng số dư ví
                </label>
                <div className="flex h-10 items-center justify-between rounded-lg border border-[#D4AF37]/40 bg-[#3A161F]/70 px-3 text-xs">
                  {user ? (
                    <>
                      <span className="font-semibold text-[#F5E6D3]">
                        Ví: <b className="text-[#FFD36C]">{formatVND(user.balance)}</b>
                      </span>
                      <Link href="/nap-the" className="font-bold text-[#FFD36C] underline">
                        Nạp tiền
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="text-[#F5E6D3]/80">Chưa đăng nhập</span>
                      <Link href="/dang-nhap" className="font-bold text-[#FFD36C] underline">
                        Đăng nhập
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#F5E6D3]">
                Ghi chú thêm (Level hiện tại, tộc, yêu cầu đặc biệt...)
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Đang ở Lv.1520, tộc Shark V3, muốn giữ nguyên trái Buddha..."
                className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 py-2 text-sm text-[#FFF0D0] placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#251217] focus:outline-none"
              />
            </div>

            {formError && (
              <div className="rounded-lg border border-rose-500/40 bg-[#3A1219] px-3.5 py-2 text-xs text-rose-200">
                {formError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D4AF37]/30 pt-4">
              <div>
                <div className="text-xs text-[#F5E6D3]/70">Tổng tiền dự kiến</div>
                <div className="text-2xl font-extrabold text-[#FFD36C]">
                  {selectedProduct ? formatVND(selectedProduct.price) : '0 ₫'}
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-[#A91B25] to-[#6B0F17] border border-[#D4AF37]/50 px-5 text-sm font-semibold text-white transition hover:from-[#C01E29] hover:to-[#7E121B]"
              >
                <span>Gửi đơn đặt cày thuê</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="glass-card rounded-xl p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#FFF0D0]">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Cam kết an toàn từ BloxVN
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#F5E6D3]/80">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Không sử dụng hack/script/phần mềm thứ 3 gây khóa tài khoản.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Không tự ý ăn, vứt hoặc trade vật phẩm/trái ác quỷ của khách.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Chỉ nhắn qua Zalo/Discord chính thức sau khi đã có mã đơn hàng.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>Báo cáo tiến độ kèm ảnh chụp màn hình định kỳ.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/45 bg-[#2D2111] p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#FFD36C]">
              <AlertTriangle className="h-4 w-4" />
              Lưu ý trước khi giao tài khoản
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#FFF0D0]/90">
              <li>• Hãy bật xác minh Email & Mã PIN cài đặt trên Roblox để bảo vệ thông tin.</li>
              <li>• Không đăng nhập vào tài khoản trong lúc shop đang cày (sẽ bị văng game).</li>
              <li>• Đổi mật khẩu ngay sau khi bạn kiểm tra và xác nhận đơn hàng hoàn tất.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CayThuePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[72rem] px-4 py-16 text-center text-[#F5E6D3]/70">
          Đang tải danh sách dịch vụ cày thuê...
        </div>
      }
    >
      <CayThueContent />
    </Suspense>
  );
}
