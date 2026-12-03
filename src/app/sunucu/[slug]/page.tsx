import { Suspense } from 'react';
import { ServerDetailClient } from '@/components/ServerDetailClient';
import { INITIAL_SERVERS } from '@/data/servers';

export function generateStaticParams() {
  return INITIAL_SERVERS.map((s) => ({ slug: s.slug }));
}

async function ServerDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ServerDetailClient slug={slug} />;
}

function DetailFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-56 animate-pulse rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-6 h-64 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
    </div>
  );
}

export default function ServerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <ServerDetailLoader params={params} />
    </Suspense>
  );
}
