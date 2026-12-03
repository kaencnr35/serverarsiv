import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryServersClient } from '@/components/CategoryServersClient';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { CATEGORIES, getCategoryBySlug } from '@/data/categories';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    return { title: 'Kategori Bulunamadı' };
  }
  return {
    title: cat.title,
    description: cat.description,
    alternates: { canonical: `/kategori/${cat.slug}` },
    openGraph: {
      title: `${cat.title} | ${SITE_NAME}`,
      description: cat.description,
      url: `${SITE_URL}/kategori/${cat.slug}`,
    },
  };
}

async function CategoryLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: cat.h1,
    description: cat.description,
    url: `${SITE_URL}/kategori/${cat.slug}`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: cat.h1, item: `${SITE_URL}/kategori/${cat.slug}` },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <CategoryServersClient category={cat} />
    </>
  );
}

function CategoryFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-44 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
      <div className="mt-6 h-64 animate-pulse rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />
    </div>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<CategoryFallback />}>
      <CategoryLoader params={params} />
    </Suspense>
  );
}
