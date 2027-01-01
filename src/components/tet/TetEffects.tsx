'use client';

import React from 'react';
import { useTetTheme } from './TetThemeProvider';

const PETALS = [
  { left: '4%', delay: '0s', duration: '12s', size: 18 },
  { left: '12%', delay: '2.4s', duration: '14s', size: 15 },
  { left: '21%', delay: '4.1s', duration: '11s', size: 17 },
  { left: '33%', delay: '1.2s', duration: '15s', size: 14 },
  { left: '44%', delay: '3.8s', duration: '12.5s', size: 16 },
  { left: '57%', delay: '0.7s', duration: '13s', size: 15 },
  { left: '68%', delay: '2.9s', duration: '14.5s', size: 18 },
  { left: '78%', delay: '4.5s', duration: '11.5s', size: 14 },
  { left: '88%', delay: '1.8s', duration: '13.5s', size: 17 },
  { left: '94%', delay: '3.1s', duration: '12s', size: 15 },
];

export default function TetEffects() {
  const { effectsEnabled } = useTetTheme();

  if (!effectsEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Multi-petal Apricot Blossoms (Hoa Mai Vàng) falling gently */}
      {PETALS.map((p, idx) => (
        <span
          key={idx}
          className="tet-petal"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        >
          <svg
            width={p.size}
            height={p.size}
            viewBox="0 0 28 28"
            fill="none"
            className="drop-shadow-[0_0_5px_rgba(255,211,108,0.45)]"
          >
            <g transform="translate(14 14)">
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-6.2"
                  rx="3.4"
                  ry="5.2"
                  fill={idx % 2 === 0 ? '#FFD36C' : '#FACC15'}
                  fillOpacity="0.9"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="2.6" fill="#A91B25" />
              <circle cx="0" cy="0" r="1.1" fill="#FFF0D0" />
            </g>
          </svg>
        </span>
      ))}

      {/* Left Desktop Margin: Apricot Branch + Lantern + Red Couplet (Câu đối đỏ) */}
      <div className="absolute left-2 top-24 hidden flex-col items-center gap-3 xl:flex">
        <svg className="h-28 w-28 opacity-85" viewBox="0 0 120 120" fill="none">
          <path
            d="M-8 14 Q 36 28 84 68 M 28 32 Q 52 14 70 10 M 54 46 Q 76 42 98 34"
            stroke="#6B4226"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {[
            [70, 10, 7],
            [84, 68, 8],
            [98, 34, 6.5],
            [40, 28, 6],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="#FFD36C" />
              <circle cx={cx} cy={cy} r={r * 0.36} fill="#A91B25" />
            </g>
          ))}
        </svg>

        {/* Hanging Red Lantern */}
        <div className="flex flex-col items-center animate-[christmas-sway_3.6s_ease-in-out_infinite] origin-top">
          <div className="h-5 w-0.5 bg-[#D4AF37]" />
          <div className="flex h-12 w-9 items-center justify-center rounded-full border border-[#FFD36C] bg-gradient-to-b from-[#C81E2B] to-[#7A1118] text-[9px] font-black text-[#FFD36C] shadow-[0_0_16px_rgba(169,27,37,0.65)]">
            PHÚC
          </div>
          <div className="h-4 w-0.5 bg-[#FFD36C]" />
        </div>

        {/* Vertical Red Couplet */}
        <div className="flex flex-col items-center rounded-md border border-[#D4AF37]/80 bg-gradient-to-b from-[#A91B25] to-[#6B0F17] px-2 py-3 text-[11px] font-extrabold leading-relaxed tracking-widest text-[#FFD36C] shadow-[0_8px_24px_rgba(0,0,0,0.5)] [writing-mode:vertical-rl]">
          XUÂN AN KHANG THỊNH VƯỢNG
        </div>
      </div>

      {/* Right Desktop Margin: Apricot Branch + Lantern + Red Couplet */}
      <div className="absolute right-2 top-24 hidden flex-col items-center gap-3 xl:flex">
        <svg className="h-28 w-28 -scale-x-100 opacity-85" viewBox="0 0 120 120" fill="none">
          <path
            d="M-8 14 Q 36 28 84 68 M 28 32 Q 52 14 70 10 M 54 46 Q 76 42 98 34"
            stroke="#6B4226"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {[
            [70, 10, 7],
            [84, 68, 8],
            [98, 34, 6.5],
            [40, 28, 6],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="#FFD36C" />
              <circle cx={cx} cy={cy} r={r * 0.36} fill="#A91B25" />
            </g>
          ))}
        </svg>

        <div
          className="flex flex-col items-center animate-[christmas-sway_3.6s_ease-in-out_infinite] origin-top"
          style={{ animationDelay: '0.6s' }}
        >
          <div className="h-5 w-0.5 bg-[#D4AF37]" />
          <div className="flex h-12 w-9 items-center justify-center rounded-full border border-[#FFD36C] bg-gradient-to-b from-[#C81E2B] to-[#7A1118] text-[9px] font-black text-[#FFD36C] shadow-[0_0_16px_rgba(169,27,37,0.65)]">
            LỘC
          </div>
          <div className="h-4 w-0.5 bg-[#FFD36C]" />
        </div>

        <div className="flex flex-col items-center rounded-md border border-[#D4AF37]/80 bg-gradient-to-b from-[#A91B25] to-[#6B0F17] px-2 py-3 text-[11px] font-extrabold leading-relaxed tracking-widest text-[#FFD36C] shadow-[0_8px_24px_rgba(0,0,0,0.5)] [writing-mode:vertical-rl]">
          NIÊN VẠN SỰ NHƯ Ý
        </div>
      </div>

      {/* 2027 Golden Goat Mascot (Linh Vật Dê Thần Tài) — Bottom Right */}
      <div className="fixed bottom-4 right-5 hidden opacity-95 lg:block">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-r from-[#251217]/95 to-[#16090D]/95 px-3 py-2 shadow-[0_6px_22px_rgba(0,0,0,0.5)] backdrop-blur-xs">
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="16" fill="#A91B25" stroke="#FFD36C" strokeWidth="1.6" />
            <path d="M11 12 C9 6.5, 13.5 5.5, 15.5 10" stroke="#FFD36C" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M25 12 C27 6.5, 22.5 5.5, 20.5 10" stroke="#FFD36C" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="18" cy="19.5" r="7.2" fill="#FFF0D0" />
            <circle cx="15.4" cy="18.3" r="1.2" fill="#10090E" />
            <circle cx="20.6" cy="18.3" r="1.2" fill="#10090E" />
            <path d="M16 23.5 L18 27.5 L20 23.5" fill="#FFD36C" />
          </svg>
          <div className="text-[10.5px] leading-tight">
            <div className="font-extrabold text-[#FFF0D0]">ĐINH MÙI 2027</div>
            <div className="font-semibold text-[#FFD36C]">Dê Thần Tài</div>
          </div>
        </div>
      </div>
    </div>
  );
}
