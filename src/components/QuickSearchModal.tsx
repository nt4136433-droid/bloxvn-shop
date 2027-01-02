'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Command } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { CATEGORY_LABELS, formatVND } from '@/lib/format';

export default function QuickSearchModal() {
  const { products } = useShop();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (!isTyping && e.key === '/') {
        e.preventDefault();
        setOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const onOpenEvent = () => setOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('bloxvn:open-search', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('bloxvn:open-search', onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return products.filter((p) => p.featured).slice(0, 8);
    }
    return products
      .filter((p) =>
        `${p.name} ${p.shortDesc} ${CATEGORY_LABELS[p.category]}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 10);
  }, [products, query]);

  const goTo = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      goTo(`/san-pham/${results[activeIndex].id}`);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh sản phẩm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#D4AF37]/50 bg-[#251217] shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[#D4AF37]/25 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#FFD36C]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Tìm nhanh Trái Ác Quỷ, Gamepass, Cày thuê..."
            className="flex-1 bg-transparent text-sm text-[#FFF0D0] placeholder:text-[#F5E6D3]/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-[#D4AF37]/70 hover:bg-[#3A161F] hover:text-[#FFD36C]"
            aria-label="Đóng tìm kiếm"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#F5E6D3]/70">
              Không tìm thấy sản phẩm phù hợp với &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => goTo(`/san-pham/${item.id}`)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    isSelected ? 'bg-[#3A161F] ring-1 ring-[#D4AF37]/40' : 'hover:bg-[#1B0D12]'
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#1B0D12] text-lg">
                    {item.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#FFF0D0]">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[#F5E6D3]/65">
                      {CATEGORY_LABELS[item.category]} • {item.deliveryTime}
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-[#FFD36C]">
                    {formatVND(item.price)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]/70" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#D4AF37]/20 bg-[#1B0D12] px-4 py-2 text-[11px] text-[#F5E6D3]/65">
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3 text-[#D4AF37]" /> K hoặc / để mở nhanh
          </span>
          <span>↑↓ chọn • Enter mở • Esc đóng</span>
        </div>
      </div>
    </div>
  );
}
