'use client';

import React from 'react';
import { useTetTheme } from './TetThemeProvider';

const PETALS = [
  { left: '5%', delay: '0s', duration: '11s', size: 14, type: 'mai' },
  { left: '14%', delay: '2.2s', duration: '13s', size: 12, type: 'dao' },
  { left: '24%', delay: '4.1s', duration: '10.5s', size: 15, type: 'mai' },
  { left: '35%', delay: '1.3s', duration: '14s', size: 11, type: 'dao' },
  { left: '46%', delay: '3.7s', duration: '12s', size: 14, type: 'mai' },
  { left: '58%', delay: '0.8s', duration: '11.5s', size: 13, type: 'dao' },
  { left: '69%', delay: '2.9s', duration: '13.5s', size: 15, type: 'mai' },
  { left: '79%', delay: '4.6s', duration: '10.8s', size: 12, type: 'dao' },
  { left: '89%', delay: '1.7s', duration: '12.5s', size: 14, type: 'mai' },
  { left: '95%', delay: '3.2s', duration: '11.2s', size: 11, type: 'dao' },
];

export default function TetEffects() {
  const { effectsEnabled } = useTetTheme();

  if (!effectsEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Natural SVG Apricot (Mai) & Peach (Đào) Petals */}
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
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-[0_0_4px_rgba(212,175,55,0.4)]"
          >
            <path
              d="M12 2C14.5 6 19 8.5 19 13.5C19 17.5 15.8 21 12 21C8.2 21 5 17.5 5 13.5C5 8.5 9.5 6 12 2Z"
              fill={p.type === 'mai' ? '#FACC15' : '#FB7185'}
              fillOpacity="0.88"
            />
          </svg>
        </span>
      ))}

      {/* Top-Left Apricot Branch (Cành Mai) */}
      <svg
        className="absolute left-0 top-16 hidden h-36 w-36 opacity-75 md:block"
        viewBox="0 0 160 160"
        fill="none"
      >
        <path
          d="M-10 20 Q 50 35 110 85 M 40 40 Q 65 20 85 15 M 70 60 Q 95 55 125 45"
          stroke="#5C3A21"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="85" cy="15" r="7" fill="#FACC15" />
        <circle cx="85" cy="15" r="2.5" fill="#A91B25" />
        <circle cx="110" cy="85" r="8" fill="#FDE047" />
        <circle cx="110" cy="85" r="3" fill="#A91B25" />
        <circle cx="125" cy="45" r="6.5" fill="#FACC15" />
        <circle cx="52" cy="36" r="6" fill="#FDE047" />
      </svg>

      {/* Top-Right Peach Branch (Cành Đào) */}
      <svg
        className="absolute right-0 top-16 hidden h-36 w-36 opacity-75 md:block"
        viewBox="0 0 160 160"
        fill="none"
      >
        <path
          d="M170 20 Q 110 35 50 85 M 120 40 Q 95 20 75 15 M 90 60 Q 65 55 35 45"
          stroke="#5C3A21"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="75" cy="15" r="7" fill="#FB7185" />
        <circle cx="75" cy="15" r="2.5" fill="#FFE3A0" />
        <circle cx="50" cy="85" r="8" fill="#F43F5E" />
        <circle cx="50" cy="85" r="3" fill="#FFE3A0" />
        <circle cx="35" cy="45" r="6.5" fill="#FB7185" />
        <circle cx="108" cy="36" r="6" fill="#FDA4AF" />
      </svg>

      {/* 2027 Golden Goat Mascot (Linh Vật Dê Thần Tài Đinh Mùi) */}
      <div className="fixed bottom-4 left-4 hidden opacity-85 lg:block">
        <div className="flex items-center gap-2 rounded-2xl border border-[#D4AF37]/40 bg-[#251217]/85 px-3 py-2 backdrop-blur-xs">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="16" fill="#A91B25" stroke="#D4AF37" strokeWidth="1.5" />
            <path d="M11 12 C9 7, 13 6, 15 10" stroke="#FFE3A0" strokeWidth="2" strokeLinecap="round" />
            <path d="M25 12 C27 7, 23 6, 21 10" stroke="#FFE3A0" strokeWidth="2" strokeLinecap="round" />
            <circle cx="18" cy="19" r="7" fill="#FFE3A0" />
            <circle cx="15.5" cy="18" r="1.2" fill="#10090E" />
            <circle cx="20.5" cy="18" r="1.2" fill="#10090E" />
            <path d="M16 23 L18 27 L20 23" fill="#D4AF37" />
          </svg>
          <div className="text-[10px] leading-tight">
            <div className="font-extrabold text-[#FFE3A0]">ĐINH MÙI 2027</div>
            <div className="text-[#D4AF37]">Dê Thần Tài</div>
          </div>
        </div>
      </div>
    </div>
  );
}
