'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { formatVND } from '@/lib/format';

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

export default function SepayAdminPanel() {
  const [data, setData] = useState<SepayAdminResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/sepay', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Không thể tải dữ liệu SePay (yêu cầu quyền Admin).');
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

  if (loading) {
    return (
      <div className="glass-card rounded-xl p-6 text-center text-xs text-[#F5E6D3]/70">
        Đang tải lịch sử giao dịch SePay...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/40 bg-[#3A1219] p-4 text-xs text-rose-200">
        {error}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#FFF0D0]">
          Đối Soát Thanh Toán SePay (VPBank)
        </h2>
        <button
          type="button"
          onClick={load}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#251217] px-3 text-xs font-semibold text-[#FFD36C] hover:border-[#FFD36C]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Làm mới
        </button>
      </div>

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

      <div className="glass-card overflow-x-auto rounded-xl">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-[#D4AF37]/25 bg-[#1B0D12] text-[#FFD36C]">
            <tr>
              <th className="px-3 py-2.5">Mã SePay</th>
              <th className="px-3 py-2.5">Số tiền</th>
              <th className="px-3 py-2.5">Mã đơn</th>
              <th className="px-3 py-2.5">Trạng thái</th>
              <th className="px-3 py-2.5">Ghi chú</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D4AF37]/15">
            {data.transactions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-[#F5E6D3]/60">
                  Chưa có giao dịch SePay nào.
                </td>
              </tr>
            ) : (
              data.transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#1B0D12]/60">
                  <td className="px-3 py-2.5 font-mono text-[#FFF0D0]">#{tx.sepayId}</td>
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
                      {tx.matchStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[#F5E6D3]/75">{tx.note || tx.content}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
