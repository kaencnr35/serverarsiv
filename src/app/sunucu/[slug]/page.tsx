import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ServerDetailClient } from '@/components/ServerDetailClient';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { INITIAL_SERVERS } from '@/data/servers';

export function generateStaticParams() {
  return INITIAL_SERVERS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const server = INITIAL_SERVERS.find((s) => s.slug === slug);
  if (!server) {
    return {
      title: `${slug} Metin2 PvP Sunucu Tanıtımı`,
      description: 'ServerArşiv güncel Metin2 PvP sunucu tanıtım ve açılış detayları.',
    };
  }
  const title = `${server.name} (${server.levelRange} ${server.type}) Metin2 PvP Server`;
  const description = `${server.tagline} ${server.description}`.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/sunucu/${server.slug}` },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/sunucu/${server.slug}`,
      images: server.bannerUrl ? [{ url: server.bannerUrl, alt: server.name }] : undefined,
    },
  };
}

async function ServerDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const server = INITIAL_SERVERS.find((s) => s.slug === slug);
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: server?.name ?? slug,
        item: `${SITE_URL}/sunucu/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c'),
        }}
      />
      <ServerDetailClient slug={slug} />
    </>
  );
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
