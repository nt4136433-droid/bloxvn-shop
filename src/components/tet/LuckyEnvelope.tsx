'use client';

import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useTetTheme } from './TetThemeProvider';

const TET_WISHES = [
  'Chúc bạn năm mới Đinh Mùi 2027 vạn sự như ý, roll đâu trúng đó!',
  'An khang thịnh vượng — Tấn tài tấn lộc — Full trái Mythical!',
  'Xuân Đinh Mùi phát tài — Cày thuê thần tốc — Max Level cực nhanh!',
  'Chúc Hải Tặc năm mới sức khỏe dồi dào, may mắn ngập tràn!',
];

export default function LuckyEnvelope() {
  const { effectsEnabled } = useTetTheme();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [wish, setWish] = useState(TET_WISHES[0]);

  if (!effectsEnabled) return null;

  const handleOpenEnvelope = () => {
    setWish(TET_WISHES[Math.floor(Math.random() * TET_WISHES.length)]);
    setOpened(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setOpened(false);
        }}
        className="fixed bottom-20 right-3 z-40 flex items-center gap-2 rounded-full border border-[#D4AF37]/80 bg-gradient-to-r from-[#A91B25] to-[#6B0F17] px-3.5 py-2 text-xs font-bold text-[#FFD36C] shadow-[0_6px_24px_rgba(169,27,37,0.5)] transition hover:scale-105 hover:border-[#FFF0D0] lg:bottom-24 lg:right-5"
        aria-label="Mở bao lì xì Tết 2027"
      >
        <span className="inline-block h-3.5 w-2.5 rounded-[2px] border border-[#D4AF37] bg-[#D4AF37]/90" />
        <span>Lì Xì 2027</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#D4AF37]/60 bg-[#251217] p-6 text-center shadow-[0_0_50px_rgba(212,175,55,0.25)]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-[#D4AF37]/70 transition hover:bg-white/10 hover:text-[#FFE3A0]"
              aria-label="Đóng"
            >
              <X className="h-4 w-4" />
            </button>

            {!opened ? (
              <div className="py-2">
                <div
                  onClick={handleOpenEnvelope}
                  className="mx-auto flex h-44 w-32 cursor-pointer flex-col items-center justify-between rounded-xl border-2 border-[#D4AF37] bg-gradient-to-b from-[#C81E2B] to-[#8C1119] p-4 shadow-[0_10px_30px_rgba(169,27,37,0.6)] transition hover:scale-105"
                >
                  <div className="h-6 w-full rounded-b-full border-b-2 border-[#D4AF37]/80" />
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#251217] text-sm font-black text-[#FFE3A0]">
                    TẾT
                  </div>
                  <span className="text-[11px] font-bold tracking-wider text-[#FFE3A0]">
                    XUÂN 2027
                  </span>
                </div>
                <p className="mt-4 text-sm font-bold text-[#FFE3A0]">
                  Chạm vào bao lì xì để nhận lời chúc đầu xuân!
                </p>
              </div>
            ) : (
              <div className="relative py-3">
                {/* Flying Gold Coins */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-4">
                  {[0, 1, 2, 3, 4].map((c) => (
                    <span
                      key={c}
                      className="inline-block h-4 w-4 rounded-full border border-[#FFE3A0] bg-[#D4AF37] shadow-[0_0_10px_#D4AF37] animate-[tet-coin-fly_1.2s_ease-out_forwards]"
                      style={{ animationDelay: `${c * 0.08}s` }}
                    />
                  ))}
                </div>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37] bg-[#A91B25]/30 text-[#FFE3A0]">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#FFE3A0]">
                  Chúc Mừng Năm Mới 2027!
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F5E6D3]">
                  {wish}
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] px-6 text-xs font-extrabold text-[#10090E] transition hover:brightness-110"
                >
                  Nhận Lộc Đầu Năm
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
