import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ResetPasswordClient } from '@/components/ResetPasswordClient';

export const metadata: Metadata = {
  title: 'Şifre Sıfırlama',
  description: 'ServerArşiv üyelik şifrenizi güvenle sıfırlayın.',
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-14">
          <div className="h-64 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  );
}
