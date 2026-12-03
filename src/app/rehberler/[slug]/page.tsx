import { Suspense } from 'react';
import { GuideDetailClient } from '@/components/GuideDetailClient';
import { GUIDES_DATA } from '@/data/guides';

export function generateStaticParams() {
  return GUIDES_DATA.map((g) => ({ slug: g.slug }));
}

async function GuideDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <GuideDetailClient slug={slug} />;
}

function GuideFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-56 animate-pulse rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-6 h-80 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
    </div>
  );
}

export default function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<GuideFallback />}>
      <GuideDetailLoader params={params} />
    </Suspense>
  );
}
