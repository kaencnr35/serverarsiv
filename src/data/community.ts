import { GiveawayItem, StreamerItem } from '@/types/server';

export const INITIAL_STREAMERS: StreamerItem[] = [];

export interface InitialGiveawaySeed {
  id: string;
  title: string;
  prize: string;
  sponsor: string;
  sponsorUrl?: string;
  endsAt: string;
  createdAt: string;
  entries: string[];
}

export const INITIAL_GIVEAWAYS: InitialGiveawaySeed[] = [
  {
    id: 'gw-seed-1',
    title: 'Haftalık Sezon Açılış EP Çekilişi',
    prize: '10 × 500 EP Başlangıç Paketi',
    sponsor: 'ServerArşiv Topluluğu',
    sponsorUrl: '/reklam',
    endsAt: '2026-12-11T21:00:00+03:00',
    createdAt: '2026-12-03T18:00:00Z',
    entries: [],
  },
  {
    id: 'gw-seed-2',
    title: 'Hafta Sonu Başlangıç Kostüm & Oto Av Çekilişi',
    prize: '5 × Başlangıç Kostüm Seti',
    sponsor: 'ServerArşiv Topluluğu',
    sponsorUrl: '/reklam',
    endsAt: '2026-12-13T21:00:00+03:00',
    createdAt: '2026-12-03T18:05:00Z',
    entries: [],
  },
];

export const INITIAL_PUBLIC_GIVEAWAYS: GiveawayItem[] = INITIAL_GIVEAWAYS.map((g) => ({
  id: g.id,
  title: g.title,
  prize: g.prize,
  sponsor: g.sponsor,
  sponsorUrl: g.sponsorUrl,
  endsAt: g.endsAt,
  status: 'active',
  entryCount: 0,
  joined: false,
  createdAt: g.createdAt,
}));
