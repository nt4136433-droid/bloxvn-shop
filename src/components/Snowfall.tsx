'use client';

import React from 'react';

const SNOWFLAKES = [
  { left: '4%', delay: '0s', duration: '9s', size: '13px', char: '🌸' },
  { left: '12%', delay: '2s', duration: '11s', size: '14px', char: '🌼' },
  { left: '21%', delay: '4s', duration: '8.5s', size: '12px', char: '🧧' },
  { left: '30%', delay: '1s', duration: '12s', size: '15px', char: '🌸' },
  { left: '41%', delay: '3.5s', duration: '9.5s', size: '13px', char: '🌼' },
  { left: '52%', delay: '0.5s', duration: '10.5s', size: '14px', char: '🌸' },
  { left: '63%', delay: '2.5s', duration: '8.8s', size: '12px', char: '🧧' },
  { left: '72%', delay: '4.5s', duration: '11.5s', size: '15px', char: '🌼' },
  { left: '83%', delay: '1.5s', duration: '9.2s', size: '13px', char: '🌸' },
  { left: '92%', delay: '3s', duration: '10s', size: '12px', char: '🌼' },
];

export default function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="snowflake select-none text-sky-200/80 drop-shadow-xs"
          style={{
            left: flake.left,
            fontSize: flake.size,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
          }}
        >
          {flake.char}
        </span>
      ))}
    </div>
  );
}
