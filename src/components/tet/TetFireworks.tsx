'use client';

import React from 'react';
import { useTetTheme } from './TetThemeProvider';

export default function TetFireworks({ active }: { active: boolean }) {
  const { effectsEnabled } = useTetTheme();
  if (!active || !effectsEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {[
        { left: '20%', top: '25%', delay: '0s', color: '#D4AF37' },
        { left: '50%', top: '18%', delay: '0.25s', color: '#FB7185' },
        { left: '80%', top: '28%', delay: '0.45s', color: '#FACC15' },
        { left: '35%', top: '40%', delay: '0.6s', color: '#FFE3A0' },
        { left: '65%', top: '38%', delay: '0.8s', color: '#F43F5E' },
      ].map((fw, idx) => (
        <div
          key={idx}
          className="absolute h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full animate-[tet-firework_1.4s_ease-out_forwards]"
          style={{
            left: fw.left,
            top: fw.top,
            animationDelay: fw.delay,
            boxShadow: `0 0 0 2px ${fw.color}, 0 0 30px ${fw.color}`,
          }}
        />
      ))}
    </div>
  );
}
