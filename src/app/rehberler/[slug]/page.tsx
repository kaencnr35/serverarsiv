import { Suspense } from 'react';
import type { Metadata } from 'next';
import { GuideDetailClient } from '@/components/GuideDetailClient';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { getGuideBySlug, GUIDES_DATA } from '@/data/guides';

export function generateStaticParams() {
  return GUIDES_DATA.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return {
      title: 'Metin2 Oyun Rehberi',
      description: 'ServerArşiv kapsamlı Metin2 rehberleri ve efsun tabloları.',
    };
  }
  return {
    title: `${guide.title} (${guide.category})`,
    description: guide.summary.slice(0, 160),
    alternates: { canonical: `/rehberler/${guide.slug}` },
    openGraph: {
      type: 'article',
      title: `${guide.title} | ${SITE_NAME}`,
      description: guide.summary.slice(0, 160),
      url: `${SITE_URL}/rehberler/${guide.slug}`,
    },
  };
}

async function GuideDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  const jsonLd = guide
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.summary,
            articleSection: guide.category,
            author: { '@type': 'Organization', name: SITE_NAME },
            publisher: { '@type': 'Organization', name: SITE_NAME },
            mainEntityOfPage: `${SITE_URL}/rehberler/${guide.slug}`,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Rehberler', item: `${SITE_URL}/rehberler` },
              {
                '@type': 'ListItem',
                position: 3,
                name: guide.title,
                item: `${SITE_URL}/rehberler/${guide.slug}`,
              },
            ],
          },
        ],
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <GuideDetailClient slug={slug} />
    </>
  );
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
