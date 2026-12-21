'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RoomIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6"
      style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface-white)] px-8 py-6 text-center shadow-[0_18px_40px_rgba(0,0,0,0.06)]">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--quiet)]"
          style={{ fontFamily: "'Courier Prime', monospace" }}
        >
          RETROBOOTH
        </p>
        <p className="mt-2 text-sm font-semibold tracking-[-0.02em]">
          Redirecting to your photobooth…
        </p>
      </div>
    </div>
  );
}
