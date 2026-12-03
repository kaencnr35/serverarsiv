import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/config/site';
import { CATEGORIES } from '@/data/categories';
import { GUIDES_DATA } from '@/data/guides';
import { INITIAL_SERVERS } from '@/data/servers';

const STATIC_LAST_MODIFIED = new Date('2026-12-03T00:00:00Z');

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${SITE_URL}/loncalar`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/rehberler`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/reklam`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/lonca-logo`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/sunucu-ekle`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/gizlilik-politikasi`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/kullanim-kosullari`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/cerez-politikasi`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/telif-iletisim`, lastModified: STATIC_LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((c) => ({
    url: `${SITE_URL}/kategori/${c.slug}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const serverRoutes: MetadataRoute.Sitemap = INITIAL_SERVERS.map((s) => ({
    url: `${SITE_URL}/sunucu/${s.slug}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = GUIDES_DATA.map((g) => ({
    url: `${SITE_URL}/rehberler/${g.slug}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticRoutes, ...categoryRoutes, ...serverRoutes, ...guideRoutes];
}
