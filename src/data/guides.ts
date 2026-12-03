import { GuideCategory, GuideItem } from '@/types/server';
import { GUIDES_PART_1 } from './guides/part1';
import { GUIDES_PART_2 } from './guides/part2';
import { GUIDES_PART_3 } from './guides/part3';
import { GUIDES_PART_4 } from './guides/part4';

export const GUIDE_CATEGORIES: GuideCategory[] = [
  'Başlangıç & Kasılma',
  'Farm, Balıkçılık & Ekonomi',
  'Sınıf & Efsun Rehberleri',
  'Sistemler & Geliştirme',
  'Zindan & Boss Rehberleri',
  'Ekipman & İtem Rehberi',
  'Meslek & Yan Beceriler',
  'Teknik Yardım & Hata Çözümleri',
  'Sunucu Kurulum & Geliştirme',
];

export const GUIDES_DATA: GuideItem[] = [
  ...GUIDES_PART_1,
  ...GUIDES_PART_2,
  ...GUIDES_PART_3,
  ...GUIDES_PART_4,
];

export function getGuideBySlug(slug: string): GuideItem | undefined {
  return GUIDES_DATA.find((guide) => guide.slug === slug);
}
