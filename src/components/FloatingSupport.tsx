'use client';

import React, { useState } from 'react';
import { MessageCircle, X, ArrowUp } from 'lucide-react';

const DISCORD_URL =
  process.env.NEXT_PUBLIC_DISCORD_INVITE || 'https://discord.gg/bloxvn';
const TIKTOK_URL =
  process.env.NEXT_PUBLIC_TIKTOK_URL || 'https://www.tiktok.com/@bloxvn';
const ZALO_URL =
  process.env.NEXT_PUBLIC_ZALO_URL || 'https://zalo.me/0900123456';

export default function FloatingSupport() {
  const [open, setOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-2">
      {open && (
        <div
          className="w-60 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
          role="region"
          aria-label="Kênh hỗ trợ trực tuyến"
        >
          <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold text-slate-900">
              Hỗ trợ & Báo đơn 24/7
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-slate-400 hover:text-slate-700"
              aria-label="Đóng hộp hỗ trợ"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-1.5 text-xs font-semibold">
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-indigo-50 px-3 py-2 text-indigo-700 transition hover:bg-indigo-100"
            >
              <span>🎮</span>
              <span>Discord Cộng Đồng</span>
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-slate-100 px-3 py-2 text-slate-800 transition hover:bg-slate-200"
            >
              <span>🎵</span>
              <span>TikTok Shop / Inbox</span>
            </a>
            <a
              href={ZALO_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl bg-blue-50 px-3 py-2 text-blue-700 transition hover:bg-blue-100"
            >
              <span>💬</span>
              <span>Chat Zalo Trực Tiếp</span>
            </a>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Mở kênh hỗ trợ Discord, TikTok, Zalo"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-600 px-4 text-xs font-bold text-white shadow-lg transition hover:bg-blue-700"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Hỗ trợ (Discord / TikTok)</span>
        </button>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Cuộn lên đầu trang"
          title="Lên đầu trang"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:border-blue-300 hover:text-blue-600"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
