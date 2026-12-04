import { GiveawayItem, StreamerItem } from '@/types/server';

export const INITIAL_STREAMERS: StreamerItem[] = [
  {
    id: 'str-seed-1',
    name: 'EjderLordTV',
    platform: 'youtube',
    channelUrl: 'https://www.youtube.com/@EjderLordTV',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    videoTitle: 'AresMT2 1-99 Oldschool Cuma 21:00 Başlangıç Rotası & Lonca Hazırlığı',
    serverSlug: 'aresmt2',
    serverName: 'AresMT2',
    startsAt: '2026-12-04T21:00:00+03:00',
    isLive: true,
    createdAt: '2026-12-03T18:00:00Z',
  },
  {
    id: 'str-seed-2',
    name: 'KaosKick',
    platform: 'kick',
    channelUrl: 'https://kick.com/kaoskick',
    videoTitle: 'Kaos2 1-105 Orta Emek — Boss Testi, Turnuva Kadrosu ve Canlı EP Dağıtımı',
    serverSlug: 'kaos2',
    serverName: 'Kaos2',
    startsAt: '2026-12-05T20:00:00+03:00',
    isLive: false,
    createdAt: '2026-12-03T18:10:00Z',
  },
  {
    id: 'str-seed-3',
    name: 'DestanFarm',
    platform: 'twitch',
    channelUrl: 'https://www.twitch.tv/destanfarm',
    videoTitle: 'Destan2 55-120 Farm Sezonu — İlk Gün 100K Hasar Rehberi ve Ekip Alımı',
    serverSlug: 'destan2',
    serverName: 'Destan2',
    startsAt: '2026-12-06T20:00:00+03:00',
    isLive: false,
    createdAt: '2026-12-03T18:20:00Z',
  },
];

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
    sponsor: 'ServerArşiv & AresMT2',
    sponsorUrl: '/sunucu/aresmt2',
    endsAt: '2026-12-11T21:00:00+03:00',
    createdAt: '2026-12-03T18:00:00Z',
    entries: [],
  },
  {
    id: 'gw-seed-2',
    title: 'Hafta Sonu Farm Kostüm & Oto Av Çekilişi',
    prize: '5 × VIP Başlangıç Kostüm Seti',
    sponsor: 'Kaos2 Sponsorluğu',
    sponsorUrl: '/sunucu/kaos2',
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
