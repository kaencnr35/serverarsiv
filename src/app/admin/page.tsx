import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AdminClient } from '@/components/AdminClient';

export const metadata: Metadata = {
  title: 'Yönetim Paneli | ServerArşiv',
  robots: { index: false, follow: false },
};

function AdminFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-24 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-6 h-80 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminClient />
    </Suspense>
  );
}
