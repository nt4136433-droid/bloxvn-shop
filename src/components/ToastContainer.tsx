'use client';

import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useShop();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          ) : toast.type === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-blue-600" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          );

        const borderClass =
          toast.type === 'error'
            ? 'border-rose-200'
            : toast.type === 'info'
            ? 'border-blue-200'
            : 'border-emerald-200';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border ${borderClass} bg-white px-4 py-3 text-sm text-slate-800 shadow-lg`}
          >
            {icon}
            <span className="flex-1 text-[13px] font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 transition hover:text-slate-700"
              aria-label="Đóng thông báo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
