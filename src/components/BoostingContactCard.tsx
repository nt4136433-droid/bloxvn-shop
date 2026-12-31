'use client';

import React, { useState } from 'react';
import { Copy, Check, MessageCircle, ShieldAlert } from 'lucide-react';
import { Order } from '@/types/shop';

const DISCORD_URL =
  process.env.NEXT_PUBLIC_DISCORD_INVITE ||
  'https://discord.com/users/970552922091970620';
const DISCORD_USERNAME =
  process.env.NEXT_PUBLIC_DISCORD_USERNAME || 'tigonshop';
const ZALO_URL =
  process.env.NEXT_PUBLIC_ZALO_URL || 'https://zalo.me/0900123456';

interface BoostingContactCardProps {
  order: Order;
}

export default function BoostingContactCard({ order }: BoostingContactCardProps) {
  const [copied, setCopied] = useState(false);

  const boostingItems = order.items
    .filter((i) => i.category === 'boosting')
    .map((i) => `${i.productName} (×${i.quantity})`)
    .join(', ');

  if (!boostingItems) return null;

  const templateMessage = [
    `[ĐƠN CÀY THUÊ ${order.id}]`,
    `- Gói: ${boostingItems}`,
    `- Tên nhân vật Roblox: ${order.robloxUsername}`,
    `- Khách hàng: ${order.customerName} (${order.contact})`,
    `- Mật khẩu Roblox: (nhập tại đây)`,
    order.note ? `- Ghi chú: ${order.note}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = () => {
    navigator.clipboard?.writeText(templateMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-800">
            Gửi Tài Khoản Cày Thuê Qua Discord / Zalo
          </h3>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-600" />
              <span>Đã chép mẫu</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Sao chép mẫu gửi TK/MK</span>
            </>
          )}
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Để bảo mật tuyệt đối, website không lưu mật khẩu Roblox của bạn. Sau khi
        chuyển khoản, hãy bấm <b>Sao chép mẫu gửi TK/MK</b> rồi gửi trực tiếp qua
        Discord hoặc Zalo bên dưới:
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-700"
        >
          <span>🎮</span>
          <span>Discord: {DISCORD_USERNAME}</span>
        </a>
        <a
          href={ZALO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          <span>💬</span>
          <span>Gửi qua Zalo</span>
        </a>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-amber-800">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>Khuyến nghị bật PIN & Email bảo mật trước khi giao tài khoản.</span>
      </div>
    </div>
  );
}
