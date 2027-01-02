'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react';
import { formatDateTime, formatVND } from '@/lib/format';

interface SepayTxRow {
  id: string;
  sepayId: number;
  accountNumber: string | null;
  transferType: string;
  transferAmount: number;
  code: string | null;
  content: string;
  orderId: string | null;
  matchStatus: string;
  note: string | null;
  createdAt: string;
}

interface SepayAdminResponse {
  summary: {
    unpaidOrders: number;
    paidOrders: number;
    totalTransactions: number;
    needsReviewCount: number;
  };
  transactions: SepayTxRow[];
}

const STATUS_STYLE: Record<string, string> = {
  matched: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
  wrong_amount: 'bg-amber-950/70 text-amber-200 border-amber-500/40',
  wrong_content: 'bg-rose-950/70 text-rose-200 border-rose-500/40',
  expired: 'bg-rose-950/70 text-rose-300 border-rose-500/40',
  unmatched: 'bg-amber-950/70 text-amber-200 border-amber-500/40',
};

const STATUS_LABELS: Record<string, string> = {
  matched: 'Đã khớp',
  wrong_amount: 'Sai số tiền',
  wrong_content: 'Sai nội dung',
  expired: 'Hết hạn',
  unmatched: 'Chưa khớp',
};

export default function SepayAdminPanel() {
  const [data, setData] = useState<SepayAdminResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  // Manual reconciliation state
  const [recOpen, setRecOpen] = useState(false);
  const [recUsername, setRecUsername] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recRef, setRecRef] = useState('');
  const [recOrderId, setRecOrderId] = useState('');
  const [recNote, setRecNote] = useState('');
  const [recSubmitting, setRecSubmitting] = useState(false);
  const [recMessage, setRecMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleManualReconcile = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecMessage(null);
    setRecSubmitting(true);
    try {
      const res = await fetch('/api/admin/sepay/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: recUsername,
          amount: Number(recAmount),
          bankReference: recRef,
          orderId: recOrderId || undefined,
          note: recNote || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setRecMessage({ type: 'err', text: json.error || 'Đối soát thất bại.' });
        return;
      }
      setRecMessage({
        type: 'ok',
        text: `Đã đối soát & cộng tiền cho ${json.username}. Số dư mới: ${formatVND(json.balanceAfter)}`,
      });
      setRecUsername('');
      setRecAmount('');
      setRecRef('');
      setRecOrderId('');
      setRecNote('');
      load();
    } catch {
      setRecMessage({ type: 'err', text: 'Lỗi kết nối máy chủ.' });
    } finally {
      setRecSubmitting(false);
    }
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/sepay', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(
          json.error || 'Không thể tải dữ liệu SePay (yêu cầu tài khoản Admin).'
        );
        return;
      }
      setData(json as SepayAdminResponse);
    } catch {
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.transactions.filter((tx) => {
      if (statusFilter === 'needs_review') {
        if (
          !['wrong_amount', 'wrong_content', 'expired', 'unmatched'].includes(
            tx.matchStatus
          )
        ) {
          return false;
        }
      } else if (statusFilter !== 'all' && tx.matchStatus !== statusFilter) {
        return false;
      }

      if (dateFilter && !tx.createdAt.startsWith(dateFilter)) {
        return false;
      }

      if (q) {
        const hay = `${tx.sepayId} ${tx.orderId || ''} ${tx.code || ''} ${tx.content} ${tx.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [data, query, statusFilter, dateFilter]);

  if (loading) {
    return (
      <div className="glass-card mt-5 rounded-xl p-6 text-center text-xs text-[#F5E6D3]/70">
        Đang tải lịch sử giao dịch SePay...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-5 rounded-xl border border-rose-500/40 bg-[#3A1219] p-4 text-xs text-rose-200">
        {error}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#FFF0D0]">
          Quản Lý Thanh Toán SePay (VietinBank)
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRecOpen((v) => !v)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#FFD36C]/60 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] px-3 text-xs font-semibold text-[#FFF0D0] hover:from-[#C01E29] hover:to-[#7E121B]"
          >
            {recOpen ? 'Đóng form đối soát' : 'Đối soát thủ công'}
          </button>
          <button
            type="button"
            onClick={load}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#251217] px-3 text-xs font-semibold text-[#FFD36C] hover:border-[#FFD36C]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Làm mới
          </button>
        </div>
      </div>

      {recOpen && (
        <form
          onSubmit={handleManualReconcile}
          className="glass-card space-y-3 rounded-xl border border-[#FFD36C]/40 p-4"
        >
          <div className="text-xs font-bold text-[#FFD36C]">
            Xác nhận thủ công giao dịch ngân hàng bị thiếu webhook (chỉ Admin)
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="text"
              required
              value={recUsername}
              onChange={(e) => setRecUsername(e.target.value)}
              placeholder="Tên tài khoản khách *"
              className="h-9 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:outline-none"
            />
            <input
              type="number"
              required
              min={1000}
              value={recAmount}
              onChange={(e) => setRecAmount(e.target.value)}
              placeholder="Số tiền (VNĐ) *"
              className="h-9 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:outline-none"
            />
            <input
              type="text"
              required
              value={recRef}
              onChange={(e) => setRecRef(e.target.value)}
              placeholder="Mã tham chiếu NH (bắt buộc) *"
              className="h-9 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:outline-none"
            />
            <input
              type="text"
              value={recOrderId}
              onChange={(e) => setRecOrderId(e.target.value)}
              placeholder="Mã đơn hàng (tùy chọn)"
              className="h-9 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:outline-none"
            />
            <input
              type="text"
              value={recNote}
              onChange={(e) => setRecNote(e.target.value)}
              placeholder="Ghi chú đối soát"
              className="h-9 rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:outline-none sm:col-span-2"
            />
          </div>
          {recMessage && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs ${
                recMessage.type === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                  : 'border-rose-500/40 bg-[#3A1219] text-rose-200'
              }`}
            >
              {recMessage.text}
            </div>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={recSubmitting}
              className="inline-flex h-9 items-center rounded-lg border border-[#FFD36C]/60 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] px-4 text-xs font-bold text-[#FFF0D0] hover:from-[#C01E29] hover:to-[#7E121B] disabled:opacity-60"
            >
              {recSubmitting ? 'Đang xử lý...' : 'Xác nhận & Cộng số dư'}
            </button>
          </div>
        </form>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Đã thanh toán', value: data.summary.paidOrders, icon: CheckCircle2 },
          { label: 'Chưa thanh toán', value: data.summary.unpaidOrders, icon: Clock },
          { label: 'Tổng GD SePay', value: data.summary.totalTransactions, icon: RefreshCw },
          { label: 'Cần đối soát', value: data.summary.needsReviewCount, icon: AlertTriangle },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="glass-card rounded-xl p-3.5 text-center"
            >
              <Icon className="mx-auto h-4 w-4 text-[#FFD36C]" />
              <div className="mt-1 text-lg font-extrabold text-[#FFF0D0]">
                {card.value}
              </div>
              <div className="text-[11px] text-[#F5E6D3]/70">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="glass-card grid gap-2.5 rounded-xl p-3 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#D4AF37]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo mã đơn, mã GD SePay, nội dung..."
            className="h-9 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] pl-8 pr-3 text-xs text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:border-[#FFD36C] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] focus:border-[#FFD36C] focus:outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="matched">Đã khớp</option>
            <option value="needs_review">Cần đối soát</option>
            <option value="wrong_amount">Sai số tiền</option>
            <option value="wrong_content">Sai nội dung</option>
            <option value="expired">Hết hạn</option>
            <option value="unmatched">Chưa khớp</option>
          </select>
        </div>
        <div className="sm:col-span-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Lọc theo ngày"
            className="h-9 w-full rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] px-3 text-xs text-[#FFF0D0] focus:border-[#FFD36C] focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-x-auto rounded-xl">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-[#D4AF37]/25 bg-[#1B0D12] text-[#FFD36C]">
            <tr>
              <th className="px-3 py-2.5">Mã GD</th>
              <th className="px-3 py-2.5">Thời gian</th>
              <th className="px-3 py-2.5">Loại</th>
              <th className="px-3 py-2.5">Số tiền</th>
              <th className="px-3 py-2.5">Mã đơn</th>
              <th className="px-3 py-2.5">Trạng thái</th>
              <th className="px-3 py-2.5">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D4AF37]/15">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-[#F5E6D3]/60">
                  Không có giao dịch phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const isTopup =
                  (tx.orderId || tx.code || '').toUpperCase().startsWith('TOPUP-');
                return (
                  <tr key={tx.id} className="hover:bg-[#1B0D12]/60">
                    <td className="px-3 py-2.5 font-mono text-[#FFF0D0]">
                      #{tx.sepayId}
                    </td>
                    <td className="px-3 py-2.5 text-[#F5E6D3]/75">
                      {formatDateTime(tx.createdAt)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded border border-[#D4AF37]/30 bg-[#1B0D12] px-2 py-0.5 text-[10px] font-semibold text-[#FFF0D0]">
                        {isTopup ? 'Nạp ví' : 'Đơn hàng'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-bold text-[#FFD36C]">
                      {formatVND(tx.transferAmount)}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[#FFF0D0]">
                      {tx.orderId || tx.code || '—'}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold ${
                          STATUS_STYLE[tx.matchStatus] ||
                          'border-[#D4AF37]/30 bg-[#1B0D12] text-[#F5E6D3]'
                        }`}
                      >
                        {STATUS_LABELS[tx.matchStatus] || tx.matchStatus}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#F5E6D3]/75">
                      {tx.note || tx.content}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
