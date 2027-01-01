'use client';

import React, { useState } from 'react';
import { MessageCircle, X, ArrowUp } from 'lucide-react';

const DISCORD_URL =
  process.env.NEXT_PUBLIC_DISCORD_INVITE ||
  'https://discord.com/users/970552922091970620';
const DISCORD_USERNAME =
  process.env.NEXT_PUBLIC_DISCORD_USERNAME || 'tigonshop';
const ZALO_URL =
  process.env.NEXT_PUBLIC_ZALO_URL || 'https://zalo.me/0900123456';

export default function FloatingSupport() {
  const [open, setOpen] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-20 left-3 z-40 flex flex-col items-start gap-2 sm:bottom-5 sm:left-5">
      {open && (
        <div
          className="w-60 rounded-2xl border border-[#D4AF37]/50 bg-[#251217]/95 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md"
          role="region"
          aria-label="Kênh hỗ trợ trực tuyến"
        >
          <div className="mb-2 flex items-center justify-between border-b border-[#D4AF37]/20 pb-2">
            <span className="text-xs font-bold text-[#FFF0D0]">
              Hỗ trợ & Báo đơn 24/7
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-0.5 text-[#D4AF37]/70 hover:text-[#FFD36C]"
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
              className="flex items-center gap-2.5 rounded-xl border border-[#D4AF37]/25 bg-[#1B0D12] px-3 py-2 text-[#FFF0D0] transition hover:border-[#D4AF37] hover:bg-[#3A161F]"
            >
              <span>🎮</span>
              <span>Discord: {DISCORD_USERNAME}</span>
            </a>
            <a
              href={ZALO_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-xl border border-[#D4AF37]/25 bg-[#1B0D12] px-3 py-2 text-[#FFD36C] transition hover:border-[#D4AF37] hover:bg-[#3A161F]"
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
          aria-label="Mở kênh hỗ trợ Discord và Zalo"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D4AF37]/60 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] px-3.5 text-xs font-bold text-[#FFF0D0] shadow-[0_6px_20px_rgba(169,27,37,0.45)] transition hover:border-[#FFD36C] hover:from-[#C01E29] hover:to-[#7E121B] sm:h-11 sm:px-4"
        >
          <MessageCircle className="h-4 w-4 text-[#FFD36C]" />
          <span className="hidden sm:inline">Hỗ trợ (Discord / Zalo)</span>
          <span className="sm:hidden">Hỗ trợ</span>
        </button>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Cuộn lên đầu trang"
          title="Lên đầu trang"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#251217]/95 text-[#FFD36C] shadow-md transition hover:border-[#FFD36C] hover:bg-[#3A161F] sm:h-11 sm:w-11"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
