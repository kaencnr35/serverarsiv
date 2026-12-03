import { Suspense } from 'react';
import { HomeClient } from '@/components/HomeClient';

function HomeFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-6 h-28 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-8 h-80 animate-pulse rounded-3xl border border-[#d4a13a]/30 bg-[var(--bg-card)]" />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeClient />
    </Suspense>
  );
}
