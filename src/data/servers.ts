import { LevelRange, ServerItem, ServerType } from '@/types/server';

export const LEVEL_RANGES: LevelRange[] = ['1-99', '1-105', '55-120', '65-250', '1-120'];

export const SERVER_TYPES: ServerType[] = ['Emek', 'Farm', "WS'lik"];

// Sabit referans takvim günü (Europe/Istanbul): prerender ve SSR'da deterministik tarih üretimi
const BASE_CALENDAR = { year: 2026, month: 12, day: 3 };

/**
 * Türkiye saatiyle (+03:00) referans güne göre deterministik
 * açılış ISO zaman damgası üretir; SSR ve istemci arasında fark oluşturmaz.
 */
export function buildOpeningIso(daysAhead: number, hour: number, minute = 0): string {
  const { year, month, day } = BASE_CALENDAR;
  const baseUtc = new Date(Date.UTC(year, month - 1, day + daysAhead));
  const yy = baseUtc.getUTCFullYear();
  const mm = String(baseUtc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(baseUtc.getUTCDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const min = String(minute).padStart(2, '0');
  return `${yy}-${mm}-${dd}T${hh}:${min}:00+03:00`;
}

export function formatOpeningDateTr(iso: string): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return iso;
  return new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp);
}

/**
 * Sunucu açılış tarihinin önümüzdeki 7 gün içinde
 * olup olmadığını kontrol eder. `nowMs` verilmezse prerender için
 * `BASE_CALENDAR` baz alınır.
 */
export function isWithinNextSevenDays(iso: string, nowMs?: number): boolean {
  const { year, month, day } = BASE_CALENDAR;
  const refMs =
    typeof nowMs === 'number' && Number.isFinite(nowMs)
      ? nowMs
      : Date.parse(
          `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00+03:00`
        );
  const targetMs = Date.parse(iso);
  if (Number.isNaN(targetMs)) return false;
  const diffDays = (targetMs - refMs) / (1000 * 60 * 60 * 24);
  return diffDays >= -0.25 && diffDays <= 7.999;
}

/** Sunucu açılış tarihinin geçip geçmediğini döndürür. */
export function isServerOpened(iso: string, nowMs?: number): boolean {
  const { year, month, day } = BASE_CALENDAR;
  const refMs =
    typeof nowMs === 'number' && Number.isFinite(nowMs)
      ? nowMs
      : Date.parse(
          `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T00:00:00+03:00`
        );
  const targetMs = Date.parse(iso);
  if (Number.isNaN(targetMs)) return false;
  return targetMs <= refMs;
}

/**
 * 4 Aralık 2026 Cuma Açılacak Metin2 PvP Sunucuları (14 Sunucu)
 * Standart ücretsiz tanıtım kayıtları — tüm istatistikler sıfırdan başlar.
 */
export const INITIAL_SERVERS: ServerItem[] = [
  {
    id: 'srv-meta-online',
    slug: 'meta-online',
    name: 'Meta Online',
    tagline: '2008 tarzında 1-99 Hard Emek; efsunsuz Nesne Market, legal satış serbest ve PC & Mobil desteği.',
    mobileSupport: true,
    logoUrl: '/logos/servers/meta-online.svg',
    bannerUrl: '/banners/servers/meta2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 Hard Emek (2008 Tarzı)',
      'Efsunsuz Nesne Market',
      'Legal Satış Serbest',
      'PC & Mobil Uyumlu',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Meta Online, 2008 dönemi klasik Metin2 hissini koruyan 1-99 Hard Emek yapısıyla 4 Aralık Cuma saat 21:00\'da kapılarını açıyor. Efsunsuz Nesne Market politikası, tamamen serbest legal satış ekonomisi ve hem PC hem Mobil üzerinden erişim imkânıyla uzun soluklu emek rekabeti sunuyor.',
    discordUrl: '',
    websiteUrl: 'https://meta2online.com/akademi/tanitim',
    accentHue: 'amber',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-m2-hero-efes',
    slug: 'm2-hero-efes',
    name: 'M2-Hero Efes',
    tagline: '1-99 Orta Emek Oldschool; PC, iOS ve Android çapraz platform, ücretsiz Oto Av ve legal satış.',
    mobileSupport: true,
    logoUrl: '/logos/servers/m2-hero-efes.svg',
    bannerUrl: '/banners/servers/m2-hero.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 Orta Emek Oldschool',
      'PC / iOS / Android Cross-Play',
      'Ücretsiz Oto Av',
      'Legal Satış Serbest',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: true,
      kemer: false,
    },
    description:
      'M2-Hero Efes, 1-99 klasik Oldschool orta emek dengesini PC, iOS ve Android çapraz platform (Cross-Play) desteğiyle buluşturuyor. 4 Aralık Cuma 21:00\'da açılacak sezonda ücretsiz Oto Av kolaylığı, yönetime Yang satışı ve serbest legal ticaret sistemi oyuncuları bekliyor.',
    discordUrl: '',
    websiteUrl: 'https://m2-hero.com',
    accentHue: 'amber',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-ayyildiz2-fetih',
    slug: 'ayyildiz2-fetih',
    name: 'Ayyıldız2 Fetih',
    tagline: '2008 TR Semi-Hard 1-99 yapısı; sınırsız Oto Av, Büyülü Metal yok, PC ve Mobil uyumlu.',
    mobileSupport: true,
    logoUrl: '/logos/servers/ayyildiz2-fetih.svg',
    bannerUrl: '/banners/servers/ayyildiz2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 2008 TR Semi-Hard',
      'Sınırsız Oto Av',
      'Büyülü Metal Yok',
      'PC & Mobil Uyumlu',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: true,
      kemer: false,
    },
    description:
      'Ayyıldız2 Fetih, 2008 TR Semi-Hard ruhunu 1-99 seviye aralığında yaşatan ve hem PC hem Mobil cihazlardan oynanabilen yeni sezon projesi olarak 4 Aralık Cuma 21:00\'da açılıyor. Büyülü Metalsiz klasik artı basma rekabetini sınırsız Oto Av kolaylığıyla dengeliyor.',
    discordUrl: '',
    websiteUrl: 'https://ayyildiz2.com',
    accentHue: 'crimson',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-lucasmetin2',
    slug: 'lucasmetin2',
    name: 'LucasMetin2',
    tagline: 'Sıkmayan ama emeğin değerini koruyan dengeli 1-99 Orta Emek farm ve PvP sunucusu.',
    mobileSupport: false,
    logoUrl: '/logos/servers/lucasmetin2.svg',
    bannerUrl: '/banners/servers/lucasmetin2.gif',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 Orta Emek',
      'Dengeli Farm & PvP',
      'Çevrimdışı Pazar',
      'Klasik 4 Karakter Yapısı',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'LucasMetin2, bunaltmayan ancak kolay da olmayan dengeli 1-99 Orta Emek yapısıyla 4 Aralık Cuma saat 21:00\'da açılıyor. Hem düzenli metin/boss farmı hem de rekabetçi alan savaşlarını tek sezonda yaşamak isteyen Metin2 oyuncuları için hazırlandı.',
    discordUrl: 'https://discord.gg/lucas2',
    websiteUrl: 'https://lucas2.online',
    accentHue: 'amber',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-badi2',
    slug: 'badi2',
    name: 'Badi2',
    tagline: 'Kostümsüz, petsiz, simyasız ve kuşaksız; saf 2008 ruhunda 1-99 Orta Emek Oldschool.',
    mobileSupport: false,
    logoUrl: '/logos/servers/badi2.svg',
    bannerUrl: '/banners/servers/badi2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      'Kostüm / Pet / Simya Yok',
      'Kuşak / Lycan / Gaya / Aura Yok',
      'Klasik Efsun Oranları',
      '1-99 Orta Emek Oldschool',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Badi2, kostüm, pet, simya, kuşak, Lycan, aura, gaya ve lolipop gibi yeni nesil eklentilerin hiçbirinin yer almadığı saf 1-99 Orta Emek Oldschool yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. Temel statüler 8-10-12, Yarı İnsan ve Kritik/Delici %5-%8-%10, silah ve büyü savunmaları %10-%12-%15, Max HP 1000-1500-2000 ve Canavar bonusları %10-%15-%20 oranlarıyla klasik efsun dengesini koruyor.',
    discordUrl: 'https://discord.gg/badi2',
    websiteUrl: 'https://www.badi2.com',
    accentHue: 'orange',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-fetih2',
    slug: 'fetih2',
    name: 'Fetih2',
    tagline: 'Gerçek emek oyuncularına yönelik 1-99 Hard Emek yapısı ve klasik gelişim dengesi.',
    mobileSupport: false,
    logoUrl: '/logos/servers/fetih2.svg',
    bannerUrl: '/banners/servers/fetih2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 Hard Emek',
      'Klasik Gelişim & Ekonomi',
      'Metin & Boss Odaklı Farm',
      'Rekabetçi Lonca Savaşları',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Fetih2, sabırlı ilerleyiş ve değerli eşya ekonomisi arayan oyuncular için hazırlanan 1-99 Hard Emek yapısıyla 4 Aralık Cuma saat 21:00\'da kapılarını açıyor. Klasik harita ve boss rekabeti etrafında kurgulanan uzun soluklu bir emek deneyimi sunuyor.',
    discordUrl: 'https://discord.gg/5drJkSxgsw',
    websiteUrl: 'https://fetih2.com',
    accentHue: 'orange',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-azradon',
    slug: 'azradon',
    name: 'Azradon',
    tagline: '1-105 Orta Emek Middleschool; Ejderha Taşı Simyası, silah emişli kuşak ve 12 dil sohbet çevirisi.',
    mobileSupport: false,
    logoUrl: '/logos/servers/azradon.svg',
    bannerUrl: '/banners/servers/azradon.webp',
    levelRange: '1-105',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-105 Middleschool (4 Sınıf)',
      'Ejderha Taşı Simyası & Kuşak',
      'PC Başı 2 Hesap Farm Limiti',
      'Kızıl Ejderha World Boss',
      '12 Dil & Dahili Sohbet Çevirisi',
    ],
    systems: {
      lycan: false,
      simya: true,
      kusak: true,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Azradon, gündelik oyuncu dostu kolaylık sistemleriyle desteklenen uluslararası 1-105 Middleschool yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. 4 klasik sınıf (Savaşçı, Ninja, Sura, Şaman), Tek Hesap ve Casual Buff desteği, PC başına en fazla 2 karakter çoklu farm engeli, günlük 12:00 ve 21:00 Kızıl Ejderha World Boss etkinliği, 30-105 arası 13 Biyolog görevi, Ejderha Taşı Simyası, silah emişli kuşak ve 12 dilde dahili sohbet çevirisi sunuyor.',
    discordUrl: 'https://discord.gg/EjK67Unkq9',
    websiteUrl: 'https://azradon.to',
    accentHue: 'emerald',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-emperia2-global',
    slug: 'emperia2-global',
    name: 'Emperia2 Global',
    tagline: '1-105 Global sunucu; çok dilli uluslararası topluluk, zindanlar, simya ve kuşak sistemleri.',
    mobileSupport: false,
    logoUrl: '/logos/servers/emperia2-global.svg',
    bannerUrl: '/banners/servers/emperia2.webp',
    levelRange: '1-105',
    type: 'Farm',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-105 Global Proje',
      'Simya & Omuz Kuşağı',
      'Zindan & Boss İçerikleri',
      'Uluslararası Oyuncu & Lonca Havuzu',
    ],
    systems: {
      lycan: false,
      simya: true,
      kusak: true,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Emperia2 Global, farklı ülkelerden oyuncuları, yayıncıları ve loncaları aynı çatı altında buluşturmayı hedefleyen 1-105 uluslararası projesiyle 4 Aralık Cuma saat 21:00\'da açılıyor. Zindan rotaları, Ejderha Taşı Simyası, kuşak ve kostüm sistemleriyle kapsamlı bir global Metin2 deneyimi sunuyor.',
    discordUrl: '',
    websiteUrl: 'https://emperia2.com',
    accentHue: 'crimson',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-gomez2',
    slug: 'gomez2',
    name: 'Gomez2',
    tagline: '70-120 Orta Emek yapısı; alışılmış files dengesiyle akıcı farm ve lonca rekabeti.',
    mobileSupport: false,
    logoUrl: '/logos/servers/gomez2.svg',
    bannerUrl: '/banners/servers/gomez2.webp',
    levelRange: '55-120',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '70-120 Orta Emek',
      'Alışılmış Files Dengesi',
      'Hızlı Farm & Dönüşüm',
      'Lonca Savaşları',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Gomez2, "Tanıdığınız yönetim, bildiğiniz files" mottosuyla 70-120 Orta Emek yapısında 4 Aralık Cuma saat 21:00\'da kapılarını açıyor. 70. seviyeden hızlı başlangıç yaparak doğrudan metin/boss farmı ve lonca rekabetine girmek isteyen oyuncular için hazırlandı.',
    discordUrl: '',
    websiteUrl: 'https://www.gomez2.com.tr',
    accentHue: 'amber',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-tarox',
    slug: 'tarox',
    name: 'Tarox',
    tagline: '1-120 + 10 Inferno aşamalı global PvM Middleschool; 7 zindan, 5 raid ve 10 dilde oyun içi Wiki.',
    mobileSupport: false,
    logoUrl: '/logos/servers/tarox.svg',
    bannerUrl: '/banners/servers/tarox.webp',
    levelRange: '1-120',
    type: 'Farm',
    openingDate: '2026-12-04T20:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-120 + 10 Inferno Aşaması',
      '7 Zindan & 5 Raid (10-30 Kişi)',
      'Eşya Yakmayan Artı Basma',
      '4 Yuvalı Element Tılsımları',
      'Pazar Araması & 10 Dil Wiki',
    ],
    systems: {
      lycan: false,
      simya: true,
      kusak: true,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Tarox – The Awakening of Fire, 120. seviyenin ardından 10 farklı Inferno aşaması, kendi bölgeleri ve 10/20/30 kişilik 5 büyük raid içeren PvM odaklı global Middleschool sunucusu olarak 4 Aralık Cuma 18:00 CET (20:00 TSİ)\'de açılıyor. 4 sınıf dengeli PvM hasarı, eşya yok etmeyen artı basma zinciri, 2 saatte 3x ganimetli Efsanevi Metin, 6 saatte 5x İlahi Metin, piyasa fiyatlı çevrimdışı pazar araması, F6 drop görünümü, aylık Battle Pass ve 10 dilde oyun içi Wiki sunuyor.',
    discordUrl: 'https://discord.gg/49Pr5n6tds',
    websiteUrl: 'https://tarox.cc',
    accentHue: 'orange',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-aindor',
    slug: 'aindor',
    name: 'Aindor',
    tagline: 'Yeniden tasarlanmış modern sistemlerle açılan uluslararası Metin2 PvP sunucusu (18:00 CET).',
    mobileSupport: false,
    logoUrl: '/logos/servers/aindor.svg',
    bannerUrl: '/banners/servers/aindor.webp',
    levelRange: '1-120',
    type: 'Farm',
    openingDate: '2026-12-04T20:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      'Uluslararası Global Sunucu',
      'Yeniden Tasarlanmış Sistemler',
      'Çok Dilli İstemci Desteği',
      '18:00 CET / 20:00 TSİ Açılış',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Aindor, alışılmış kalıpların dışına çıkan yenilenmiş sistemleri ve çok dilli uluslararası topluluğuyla 4 Aralık Cuma 18:00 CET (20:00 TSİ)\'de büyük açılışını gerçekleştiriyor. Modern oynanış konforu arayan global oyuncular için tasarlandı.',
    discordUrl: 'https://discord.gg/Nnre2Q8EyN',
    websiteUrl: 'https://aindor.to',
    accentHue: 'amber',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-puremt2',
    slug: 'puremt2',
    name: 'PureMt2',
    tagline: 'Klasik Metin2 ruhunu modern konfor, adil ekonomi ve yeni sistemlerle buluşturan global sunucu.',
    mobileSupport: false,
    logoUrl: '/logos/servers/puremt2.svg',
    bannerUrl: '/banners/servers/puremt2.webp',
    levelRange: '1-120',
    type: 'Emek',
    openingDate: '2026-12-04T22:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      'Klasik & Modern Denge',
      'Adil Oyun Ekonomisi',
      'Çok Dilli Global Topluluk',
      '20:00 CET / 22:00 TSİ Açılış',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'PureMt2, "Klasik oyna, modern yaşa" anlayışıyla eski Metin2 atmosferini düşünülmüş yaşam kalitesi (QoL) konforu ve adil oyun yapısıyla harmanlayarak 4 Aralık Cuma 20:00 CET (22:00 TSİ)\'de açılıyor.',
    discordUrl: '',
    websiteUrl: 'https://puremt2.de/praesentation',
    accentHue: 'crimson',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-goldmt2',
    slug: 'goldmt2',
    name: 'GoldMt2',
    tagline: '65-250 bol dönüşümlü Orta Emek; son dönüşüm Gold Zırh ve Dragon Kılıcı, bilek & efsun odaklı PvP.',
    mobileSupport: false,
    logoUrl: '/logos/servers/goldmt2.svg',
    bannerUrl: '/banners/servers/goldmt2.webp',
    levelRange: '65-250',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '65-250 Orta Emek',
      'Gold Zırh & Dragon Kılıcı Dönüşümü',
      'Bol Dönüşüm Zinciri',
      'Efsun & Bilek Odaklı PvP',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'GoldMt2, 65-250 bol dönüşümlü Orta Emek yapısıyla 4 Aralık Cuma saat 21:00\'da açılıyor. Son dönüşümlerde Gold Zırh ve Dragon Kılıcı hedefleriyle, efsun bilgisinin ve oyuncu bileğinin öne çıktığı yüksek tempolu bir PvP & dönüşüm ortamı sunuyor.',
    discordUrl: 'https://discord.gg/goldmt2',
    websiteUrl: 'https://goldmt2.com',
    accentHue: 'amber',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
  {
    id: 'srv-athera2',
    slug: 'athera2',
    name: 'Athera2',
    tagline: '1-160 global PvM & PvP; 14 bölümlük rehber, 180 slot çevrimdışı pazar, zindan takibi ve Battle Pass.',
    mobileSupport: false,
    logoUrl: '/logos/servers/athera2.svg',
    bannerUrl: '/banners/servers/athera2.webp',
    levelRange: '65-250',
    type: 'Farm',
    openingDate: '2026-12-04T23:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-160 Seviye Aralığı',
      '14 Bölümlük İlerleme Rehberi',
      '180 Slot Çevrimdışı Pazar',
      'Zindan Takibi & Battle Pass',
      '6 Dil (Türkçe Dahil)',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Athera2 – Echoes of a Fallen Age, 1-160 seviye aralığı ve yüksek performanslı 64-bit istemcisiyle 4 Aralık Cuma 21:00 CET (23:00 TSİ)\'de açılıyor. 14 bölümlük rehber (Guideline), 20 görevli sezonluk Battle Pass, 90\'dan 180 slota genişletilebilir çevrimdışı pazar, 60. seviyeye kadar 6 becerili pet, 6 PvM becerili binek, World Boss sıralama sandıkları (Altın/Gümüş/Bronz) ve zindan bekleme süresi hatırlatıcısıyla 6 dilde (Türkçe dahil) hizmet veriyor.',
    discordUrl: 'https://discord.gg/CuNPzAb24G',
    websiteUrl: 'https://athera2.xyz',
    accentHue: 'crimson',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
];
