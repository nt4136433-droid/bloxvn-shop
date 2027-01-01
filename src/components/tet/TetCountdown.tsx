'use client';

import React, { useEffect, useState } from 'react';

const TARGET_DATE = new Date('2027-02-06T00:00:00+07:00').getTime();

export default function TetCountdown() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    arrived: false,
  });

  useEffect(() => {
    const update = () => {
      const diff = TARGET_DATE - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        arrived: false,
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  if (timeLeft.arrived) {
    return (
      <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#251217]/90 px-4 py-2 text-sm font-bold text-[#FFE3A0] shadow-[0_0_20px_rgba(212,175,55,0.2)]">
        <span>🎆 CHÚC MỪNG NĂM MỚI XUÂN ĐINH MÙI 2027!</span>
      </div>
    );
  }

  const units = [
    { label: 'Ngày', value: timeLeft.days },
    { label: 'Giờ', value: timeLeft.hours },
    { label: 'Phút', value: timeLeft.minutes },
    { label: 'Giây', value: timeLeft.seconds },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-2 sm:gap-3">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
        Đếm ngược Giao Thừa Đinh Mùi:
      </span>
      <div className="flex items-center gap-1.5">
        {units.map((u) => (
          <div
            key={u.label}
            className="flex min-w-[46px] flex-col items-center rounded-lg border border-[#D4AF37]/40 bg-[#251217]/95 px-2 py-1 shadow-[0_0_12px_rgba(212,175,55,0.12)]"
          >
            <span className="text-sm font-extrabold tabular-nums text-[#FFE3A0] sm:text-base">
              {String(u.value).padStart(2, '0')}
            </span>
            <span className="text-[9px] uppercase tracking-wider text-[#D4AF37]/80">
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
