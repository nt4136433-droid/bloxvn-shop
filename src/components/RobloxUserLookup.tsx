'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2, Search } from 'lucide-react';

interface RobloxProfile {
  id: number;
  name: string;
  displayName: string;
  avatarUrl: string | null;
}

interface RobloxUserLookupProps {
  username: string;
  onVerified?: (canonicalName: string) => void;
}

export default function RobloxUserLookup({
  username,
  onVerified,
}: RobloxUserLookupProps) {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<RobloxProfile | null>(null);
  const [error, setError] = useState('');

  const handleCheck = async () => {
    const clean = username.trim();
    if (clean.length < 3) {
      setError('Nhập tối thiểu 3 ký tự để kiểm tra.');
      setProfile(null);
      return;
    }

    setLoading(true);
    setError('');
    setProfile(null);
    try {
      const res = await fetch(
        `/api/roblox/lookup?username=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Không tìm thấy tài khoản Roblox.');
        return;
      }
      setProfile(data as RobloxProfile);
      onVerified?.(data.name);
    } catch {
      setError('Không thể kiểm tra lúc này.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-1.5 space-y-1.5">
      <button
        type="button"
        onClick={handleCheck}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <Search className="h-3 w-3" />
        )}
        <span>Kiểm tra đúng nick Roblox</span>
      </button>

      {error && <p className="text-[11px] text-rose-600">{error}</p>}

      {profile && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/80 p-2">
          {profile.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="h-9 w-9 rounded-lg border border-emerald-200 bg-white object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="truncate">{profile.displayName}</span>
            </div>
            <div className="font-mono text-[11px] text-emerald-700">
              @{profile.name}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
