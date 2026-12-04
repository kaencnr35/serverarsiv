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
 * Resmi tanıtım sayfaları incelenerek doğrulanan sistem ve özelliklerle hazırlanmıştır.
 */
export const INITIAL_SERVERS: ServerItem[] = [
  {
    id: 'srv-meta-online',
    slug: 'meta-online',
    name: 'Meta Online',
    tagline:
      'PC, Android ve iOS ortak 1-99 Hard Emek; Otomatik Av, efsunsuz Nesne Market, legal satış ve alan bossları.',
    mobileSupport: true,
    logoUrl: '/logos/servers/meta-online.svg',
    bannerUrl: '/banners/servers/meta2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 Hard Emek (PC / Android / iOS)',
      'Otomatik Av & Çoklu Hesap',
      'Biyolog, Pasif Beceri & Gaya Mağazası',
      'Efsunsuz Nesne Market & Legal Satış',
      'Klasik Alan Bossları (Ork Reisi → Alev Kral)',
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
      'Meta Online (Akademi), Windows PC, Android (Google Play & APK) ve iOS (TestFlight) üzerinden aynı dünyada oynanabilen 2008 tarzı 1-99 Hard Emek yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. Efsunsuz Nesne Market ve serbest legal satış ekonomisinin yanında Otomatik Av, Biyolog görevleri, Pasif Beceriler, Gaya Mağazası, Craft, Çoklu Hesap ve Ork Reisi\'nden Alev Kral\'a uzanan klasik alan boss dropları (Efsun/Arttırma, Kötü Ruh, Münzevi, Ayışığı) yer alıyor.',
    discordUrl: 'https://discord.gg/meta2online',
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
    tagline:
      '175.000 TL nakit sıralama ödüllü + 350.000 TL yönetime Yang satışlı 1-99 Oldschool; PC/Android/iOS Cross-Play ve Oto Av.',
    mobileSupport: true,
    logoUrl: '/logos/servers/m2-hero-efes.svg',
    bannerUrl: '/banners/servers/m2-hero.webp',
    promoVideoTitle: 'M2-Hero Efes — 1-99 Oldschool Cross-Play Resmi Tanıtım Videosu',
    promoVideoUrl: 'https://www.youtube.com/watch?v=q7_veGwcbFc',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    prizePool: '175.000 TL Ödül',
    expectedOnline: '',
    features: [
      '175.000 TL Nakit Ödül + 350.000 TL Yang Bütçesi',
      'PC / Android / iOS Cross-Play (Tek Hesap)',
      'Otomatik Av (PC & Mobil, 2 Client Hakkı)',
      'Item Kiralama, 5 Kademeli Evrim & Balık Botu',
      'Official TR Efsun, Battle Pass & LycanShield',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: false,
      otoAv: true,
      kemer: false,
    },
    description:
      'M2-Hero Efes (Server 2), 175.000 TL nakit sıralama ödülü (1. 100.000 TL, 2. 50.000 TL, 3. 25.000 TL) ve açılışın ilk haftası 350.000 TL bütçeli doğrudan yönetime Yang satışı ile 4 Aralık Cuma 21:00\'da açılıyor. Windows PC, Android APK ve iOS TestFlight üzerinden tek hesapla Cross-Play oynanış, ilk girişte hazır Otomatik Av (2 client hakkı), Item Kiralama, 5 Kademeli Evrim, Official TR efsunlar, klasik Lv30–90 Biyolog, Battle Pass, Balık Botu, Pazar Arama + tek tık satıcıya ışınlanma, K Envanter, resmi Legal Satış (karakter/EP satışı yasak), No-P2W market ve LycanShield hile koruması sunuyor.',
    discordUrl: 'https://discord.gg/m2hero',
    websiteUrl: 'https://m2-hero.com/tanitim/',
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
    tagline:
      '2008 TR 1-99 Semi-Hard; PC/Android/iOS (2 istemci), sınırsız Oto Av, Büyülü Metal yok ve Çiçek Özü sistemi.',
    mobileSupport: true,
    logoUrl: '/logos/servers/ayyildiz2-fetih.svg',
    bannerUrl: '/banners/servers/ayyildiz2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 2008 TR Semi-Hard (Büyülü Metal Yok)',
      'Sınırsız Oto Av (PC + Android + iOS)',
      'Teknede Balık Avı & Ücretsiz Balık Botu',
      'Çiçek Özü (Şebnem) & Oto BK Okuma',
      'Köy Oyuncu Pazarları + Pazar Arama Camı',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: false,
      otoAv: true,
      kemer: false,
    },
    description:
      'Ayyıldız2 Fetih, Büyülü Metalin bulunmadığı 2008 TR Semi-Hard 1-99 yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. PC (120/144/240 FPS), Android ve iOS (aynı anda 2 istemci + arka plan) desteği, sınırsız Oto Av, Oto Pelerin/Takviye/Satış, ücretsiz Balık Botu ve teknede balık avı, 25+ Metinlerden düşen 6 renkli Çiçek Özü (Şebnem) sistemi, Oto Beceri Kitabı okuma, K Envanteri, Uzaktan Biyolog, köy oyuncu pazarları + Pazar Arama Camı ve oyun içi Ses Merkezi sunuyor.',
    discordUrl: 'https://discord.gg/ayyildiz2',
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
    tagline:
      '1-99/105/120 3 Kademeli Alesta Mobile (PC/Android/iOS); 7/24 ücretsiz Oto Av, Simya, Kuşak ve Offline Shop.',
    mobileSupport: true,
    logoUrl: '/logos/servers/lucasmetin2.svg',
    bannerUrl: '/banners/servers/lucasmetin2.gif',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-99 → 105 → 120 3 Kademeli Emek',
      'PC / Android / iOS (64-Bit İstemci)',
      '7/24 Ücretsiz Perma Oto Av',
      'Simya & Kuşak (105 Güncellemesi)',
      'Offline Shop, Arama Camı & Legal Satış',
    ],
    systems: {
      lycan: false,
      simya: true,
      kusak: true,
      offlineShop: true,
      otoAv: true,
      kemer: false,
    },
    description:
      'LucasMetin2 (Alesta Mobile), 1-99 başlayıp kademeli güncellemelerle 105 (Simya, Kuşak ve zindanlar) ve 120 (Official Yohara, Levelli Pet & Aura) seviyesine ilerleyen 3 kademeli Emek yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. Windows, Android ve iOS App Store desteği, 4 klasik sınıf (Lycan yok), 7/24 ücretsiz Perma Oto Av, Offline Shop + Arama Camı, Kadim/PvM Efsunlar, Battle Pass, Kolezyum Arena ve lucas2.com.tr üzerinden resmi legal satış imkânı sunuyor. (Aynı saatte PC\'ye özel 55-120 Farm yapısındaki Lucas2 Winter sezonu da açılıyor.)',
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
    tagline:
      'Dolunay/KDP düşürmeli saf 1-99 Orta Emek; Kostüm/Pet/Simya/Kuşak/Lycan yok, Offline Shop, 3 hesap Multifarm ve Legal Satış.',
    mobileSupport: false,
    logoUrl: '/logos/servers/badi2.svg',
    bannerUrl: '/banners/servers/badi2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      'Kostüm / Pet / Simya / Kuşak / Lycan Yok',
      'Aura / Gaya / Pasif Skil / Ünvan / Rütbe Yok',
      'Offline Shop, K Envanteri & Oto Sil-Sat',
      'Dolunay & KDP Düşürmeli + 3 Hesap Multifarm',
      'Legal Satış & 4 Klasik Zindan (Kule → Katakomb)',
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
      'Badi2, Dolunay ve KDP düşürmeli klasik 1-99 Orta Emek yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. Kostüm, Pet, Simya, Kuşak, Lycan, Aura, Gaya, Şifa, İlham, Ünvan, Rütbe, Pasif Skil ve Evrimli Leş sistemlerinin hiçbiri bulunmuyor. Kırık efsunsuz ful klasik efsun oranları (Max HP 1000-2000, Statü 8-12, Kritik/Delici/Yarı %5-%10, Savunmalar %10-%15), Offline Shop + K Envanteri + Kaydetmeli Otomatik Sil-Sat, 3 hesap Multifarm drop limiti, Legal Satış, F5 Hızlı Menü, 4 klasik zindan (Şeytan Kulesi, Barones\'in İni, Kristal Oda, Şeytan Katakombu), Lv30–94 Biyolog ve klasik Triton/Mavi Çelik dönüşümleri sunuyor.',
    discordUrl: 'https://discord.gg/vyZhZTmRcf',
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
    tagline:
      '250.000 TL ödül havuzlu kademeli 1-99 Hard Emek; 3 günlük Offline Shop, 2 hesap farm limiti ve 3 aşamalı Battle Pass.',
    mobileSupport: false,
    logoUrl: '/logos/servers/fetih2.svg',
    bannerUrl: '/banners/servers/fetih2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    prizePool: '250.000 TL Ödül',
    expectedOnline: '',
    features: [
      '250.000 TL Global & Bireysel Ödül Havuzu',
      '1-99 Kademeli Hard Emek (Non-P2W Market)',
      '3 Günlük Offline Shop & Gelişmiş F5 Menüsü',
      'Multi Farm Engeli (2 Hesap) & Oto Toplama',
      'Legal Satış (Playsell / İtemci / OyunAlışveriş)',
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
      'Fetih2, 250.000 TL toplam ödül havuzu (ilk 75. seviye 22.500 TL, ikinci 75. seviye 12.500 TL ve global/bireysel görev ödülleri) ile kademeli 1-99 Hard Emek yapısında 4 Aralık Cuma 21:00\'da açılıyor. P2W olmayan Nesne Market (tüm eşyalar oyun içi elde edilebilir), 3 günlük uzaktan yönetilebilir Offline Shop, 2 hesap Multi Farm Engeli, Oto Toplama Filtresi ve +7/+8/+9 korumalı Oto Sil-Sat, 3 aşamalı Battle Pass, 4 saatte bir doğan Patron Takip sistemi, Pasif Skiller, NPC Craft, Playsell/İtemci/OyunAlışveriş legal satış desteği ve klasik efsun oranları (Max HP 2000, Statü 12, Kritik/Delici/Yarı %10, Savunmalar %15) sunuyor.',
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
    tagline:
      '1-105 Klasik Middleschool; Mitsi Simya, Omuz Kuşağı, 180 slot vergisiz Offline Shop, 8 zindan ve One Account Buff.',
    mobileSupport: false,
    logoUrl: '/logos/servers/azradon.svg',
    bannerUrl: '/banners/servers/azradon.webp',
    levelRange: '1-105',
    type: 'Emek',
    openingDate: '2026-12-04T22:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-105 Klasik Middleschool (4 Sınıf)',
      'Ejderha Taşı Simyası (İşlenmemiş → Mitsi)',
      'Omuz Kuşağı & 180 Slot Vergisiz Offline Shop',
      '8 Zindan (3 Gün Devreden Giriş Hakkı)',
      'One Account Buff, Casual Buff & Pity +Basma',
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
      'Azradon, 1-105 Klasik Middleschool yapısıyla 4 Aralık Cuma 20:00 CET (22:00 TSİ)\'de açılıyor. 4 klasik sınıf (Lycan yok), İşlenmemiş\'ten Mitsi\'ye Ejderha Taşı Simyası, Dönüşüm Belgesi+ destekli Omuz Kuşağı, 180 slota kadar vergisiz Offline Shop + bonus bazlı Mağaza Araması, PC başı 2 hesap farm limiti, tek karaktere çift ganimet veren One Account Buff ve Casual Buff, 3 gün hak devreden 8 zindan (Ork Sığınağı → Razadör & Nemere), 12:00/21:00 Kırmızı Ejderha World Boss, Azradon\'un Kutsaması (Pity) yükseltme, 13 Biyolog görevi, kişisel Buffi Şaman, 1v1/5v5 Arena ve 12 dilde dahili sohbet çevirisi sunuyor.',
    discordUrl: 'https://discord.gg/EjK67Unkq9',
    websiteUrl: 'https://azradon.to/praesentation',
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
    tagline:
      '650.000 TL ödül havuzlu PC & Mobil 1-105 Sürgünlü Orta Emek; Ücretsiz Oto Av, Battlepass, Müzayede ve Legal Satış.',
    mobileSupport: true,
    logoUrl: '/logos/servers/emperia2-global.svg',
    bannerUrl: '/banners/servers/emperia2.webp',
    levelRange: '1-105',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    prizePool: '650.000 TL Ödül',
    expectedOnline: '',
    features: [
      '650.000 TL Global Sıralama Ödül Havuzu',
      'PC / Android / iOS Cross-Play (1-105 Orta Emek)',
      'Ücretsiz Otomatik Av, Battlepass & Coin Çarkları',
      'Sabit Efsunlar, 6 Boss (Lucifer → Nemere)',
      'Müzayede, Kiralama & itemci.com Legal Satış',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: false,
      otoAv: true,
      kemer: false,
    },
    description:
      'Emperia2 Global, 650.000 TL toplam ödül havuzu (ilk 1 ay her hafta 20K/10K/5K TL ve son hafta 40K TL Metin Hasar sıralama ödülleri + Emperia Lonca Ligi) ile PC, Android ve iOS çapraz platform (Cross-Play) 1-105 Sürgünlü Orta Emek yapısında 4 Aralık Cuma 21:00\'da açılıyor. 4 klasik sınıf (Lycan yok), Ücretsiz Otomatik Av, Ücretsiz Battlepass ve Coin Çarkları, sabit efsunlar (Max HP 3000, Statü 12, Yarı İnsan 12, Savunmalar 15), Lucifer\'den Nemere\'ye 6 boss ve Patron Takip, Lv30–94 Biyolog, Müzayede, Eşya Kiralama, Korumalı Farm Bölgesi, Multi Farm Engeli, LycanShield & EmperiaShield ve itemci.com Legal Satış desteği sunuyor.',
    discordUrl: 'https://discord.gg/emperia2',
    websiteUrl: 'https://emperia2.com/tanitim/',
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
    tagline:
      '70-120 Orta Emek + Şampiyon Level (1-30); 2 Client drop limiti, Çevrimdışı Pazar, Ticaret Camı ve Balık Botu.',
    mobileSupport: false,
    logoUrl: '/logos/servers/gomez2.svg',
    bannerUrl: '/banners/servers/gomez2.webp',
    levelRange: '55-120',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '70-120 Orta Emek + Şampiyon Level 1-30',
      '4 Karakter Irkı, 2 Krallık, 2 Client Drop',
      'Çevrimdışı Pazar, Ticaret Camı & Balık Botu',
      'Giyilebilir Şebnem +9, Madalyon +9, Tılsım +20',
      'Geniş Farmlık & VS\'lik Dönüşüm Zinciri',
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
      'Gomez2, 70-120 Orta Emek ve 1-30 Şampiyon Level (30. seviyede +%800 Canavar/Metin/Patron ve +%250 PvM ortalama zarar) sistemiyle 4 Aralık Cuma 21:00\'da açılıyor. 4 klasik sınıf (Lycan yok), 2 Krallık, 2 Client drop limiti, +9 başlangıç seti ve perma şebnem/iksirler, giyilebilir gelişim (Şebnem +9, Madalyon +9, Ejderha Tanrısı +5, Tılsım +20), Çevrimdışı Pazar + Ticaret Camı, Balık Botu, Sesli Sohbet, Zindan Takip, Alan Boss Savaşları, İtemci partnerliği ve Tier-III Kutsal Altın\'a kadar farmlık/VS\'lik dönüşüm zinciri sunuyor.',
    discordUrl: 'https://discord.com/invite/Gw2NyrHyse',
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
    tagline:
      'No-P2W 1-120 + 10 Inferno aşamalı global PvM & PvP; 7 zindan, 5 grup raidi (10-30 kişi), Jotun Kemer ve 10 dil Wiki.',
    mobileSupport: false,
    logoUrl: '/logos/servers/tarox.svg',
    bannerUrl: '/banners/servers/tarox.webp',
    levelRange: '1-120',
    type: 'Farm',
    openingDate: '2026-12-04T20:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-120 + 10 Inferno Aşaması (4 Dengeli Sınıf)',
      '7 Zindan & 5 Grup Raidi (10/20/30 Kişi)',
      'No-P2W Market (Bonuslu Kostüm Yalnızca Raid)',
      'Jotun PvP Kemer & 4 Element Tılsımı',
      'Piyasa Fiyatlı Çevrimdışı Pazar & 10 Dil Wiki',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: false,
      offlineShop: true,
      otoAv: false,
      kemer: true,
    },
    description:
      'Tarox – The Awakening of Fire, "Güç sadece oyundan gelir" (Nesne Market kostümlerinde bonus yok, bonuslu kostümler yalnızca Raid\'lerden düşer) ilkesiyle 4 Aralık Cuma 18:00 CET (20:00 TSİ)\'de açılıyor. 4 klasik sınıf (Lycan yok), 120. seviye sonrası 10 Inferno aşaması (Duman Ormanı, Obsidyen Uçurumu, Yıldız Yarığı), 7 zindan (Örümcek Barones → Buz Ateşi Kralı), 10/20/30 kişilik 5 büyük Raid, Jotun PvP seti (silah, zırh, kalkan ve kemer), eşya yakmayan artı basma zinciri, 4 element tılsımı, 3x Efsanevi / 5x İlahi Metin, piyasa fiyatlı Çevrimdışı Pazar, Ebedi Balık balıkçılık sistemi, Battle Pass ve 10 dilde oyun içi Wiki sunuyor.',
    discordUrl: 'https://discord.gg/49Pr5n6tds',
    websiteUrl: 'https://tarox.cc/presentation/tr.html',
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
    tagline:
      '1-110 MiddleSchool Medium (13 dil); 2 desteli Simya, %25 Kuşak, Ruh Kemeri, Offline Shop, EXP Oto Av ve 12 zindan.',
    mobileSupport: false,
    logoUrl: '/logos/servers/aindor.svg',
    bannerUrl: '/banners/servers/aindor.webp',
    levelRange: '1-120',
    type: 'Farm',
    openingDate: '2026-12-04T20:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-110 MiddleSchool Medium (13 Dil, Türkçe Dahil)',
      '2 Desteli Simya, %25 Kuşak & Ruh Kemeri +9',
      'Offline Shop, EXP Odaklı Oto Av & Kalıcı Buffi',
      '12 Zindan (Maymun → Hidra & Exedyar)',
      'Süreler Sadece Savaşta İşler • Pity & No-P2W',
    ],
    systems: {
      lycan: false,
      simya: true,
      kusak: true,
      offlineShop: true,
      otoAv: true,
      kemer: true,
    },
    description:
      'Aindor, 1-110 seviye aralığında MiddleSchool Medium yapısıyla 4 Aralık Cuma 18:00 CET (20:00 TSİ)\'de açılıyor. 4 klasik sınıf / 8 PvM dengeli beceri yolu (Lycan yok), yalnızca savaşta süresi işleyen 2 desteli (Dünya/Gökyüzü) Ejderha Taşı Simyası, %25 emişli Kuşak, Ruh Kemeri, teklif destekli Çevrimdışı Pazar + Pazar Arama, günlük sınırsız EXP odaklı Otomatik Av, kalıcı Buffi, 12 zindan (Maymun Zindanı → Hidra & Exedyar), Casual Mod (-%40 zindan bekleme süresi), +basma/biyolog/pet Garanti (Pity) sayacı, 14 harita Canavar Kartları, 15 Pasif Beceri ve simya/efsun satışı bulunmayan No-P2W market (RMT yasak) sunuyor.',
    discordUrl: 'https://discord.gg/aindor',
    websiteUrl: 'https://aindor.to/presentation',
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
    tagline:
      'Klasik 1-99 çizgisinde modern global sunucu; günde 6 saat ücretsiz F9 Oto-Farm, Nadirlik sistemi, MiniMe ve Özel Instance.',
    mobileSupport: false,
    logoUrl: '/logos/servers/puremt2.svg',
    bannerUrl: '/banners/servers/puremt2.webp',
    levelRange: '1-99',
    type: 'Emek',
    openingDate: '2026-12-04T22:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      'Günde 6 Saat Ücretsiz Dahili [F9] Oto-Farm',
      'Ücretsiz Offline Shop (Lv25+) & Pazar Arama',
      'Eşya Nadirlik Sistemi (Sıradan → Efsanevi)',
      'Solo / Grup Özel Instance Haritalar',
      'Ücretsiz Kalıcı Premium, [F6] Switchbot & MiniMe',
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
      'PureMt2, "Klasik oyna, modern yaşa" anlayışıyla 4 Aralık Cuma 20:00 CET (22:00 TSİ)\'de açılıyor. 4 klasik sınıf (Lycan yok), her hesap için günde 6 saat ücretsiz dahili [F9] Oto-Farm (4 rota, metin/boss hedefleme, düşük HP kaçışı), Lv25\'ten itibaren ücretsiz Offline Shop + pazar arama, Sıradan\'dan Efsanevi\'ye Eşya Nadirlik Sistemi ve drop filtresi, 1. Köy\'den Buz Diyarı\'na solo/grup Özel Instance haritalar, herkese kalıcı ücretsiz Premium konfor, [F6] Switchbot, 90 Av Görevi, Lv30–94 Biyolog, 10 setli Gardırop ve stil yoldaşı MiniMe sistemi sunuyor.',
    discordUrl: 'https://discord.gg/nzMMz6erB9',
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
    tagline:
      '65-250 Orta Emek Farm & WS; Simya/Kuşak/Lycan yok, Gold & Dragon dönüşüm, OfflineShop, Bahisli 1v1 Düello ve tek kat zindanlar.',
    mobileSupport: false,
    logoUrl: '/logos/servers/goldmt2.svg',
    bannerUrl: '/banners/servers/goldmt2.webp',
    levelRange: '65-250',
    type: 'Emek',
    openingDate: '2026-12-04T21:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '65-250 Orta Emek (Gold Zırh & Dragon Kılıcı)',
      'Simya / Kuşak / Lycan / Rebirth / Kanat Yok',
      'OfflineShop, Tek Kat Zindanlar & %500 Droplar',
      'İtemine 1v1 Bahisli Ring Düello & Silah Evrim',
      'İlk 15 Gün Legal Satış Yasak (Non-P2W Market)',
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
      'GoldMt2, Simya, Kuşak, Lycan, Zırh Evrim, Rebirth, Seviyeli Pet, Tılsım ve Kanat gibi sistemlerin yer almadığı 65-250 Orta Emek Farm & WS yapısıyla 4 Aralık Cuma 21:00\'da açılıyor. Gold Zırh ve Dragon Kılıcı son dönüşümleri, %500 droplar, kalıcı şebnem/markalar, sabit efsunlar (Max HP 3000, Savunmalar %20, Yarı İnsan %10→%15 yükseltme), her haritada kurulan OfflineShop, İtemine 1v1 Bahisli Ring Düello, Silah Evrim, Kırmızı Tüy Kalem, tek kat kolaylaştırılmış zindanlar (Lusifer, Azrail, Barones, Mavi Ejderha, Nemere, Razadör), ilk 250 seviye EP + TL ödüllü lonca turnuvaları, Cuma Canlı Tombala, Non-P2W Nesne Market ve ilk 15 gün kesin legal satış yasağı sunuyor.',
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
    tagline:
      '1-160 global PvM & PvP; Hükümdar Kuşağı, Rün & Tılsım, 180 slot Offline Shop, Metin Sırası ve 10 zindan.',
    mobileSupport: false,
    logoUrl: '/logos/servers/athera2.svg',
    bannerUrl: '/banners/servers/athera2.webp',
    promoVideoTitle: 'Athera2 — Echoes of a Fallen Age Resmi Tanıtım Fragmanı',
    promoVideoUrl: 'https://www.youtube.com/watch?v=PqHo6AdnTDs',
    levelRange: '65-250',
    type: 'Farm',
    openingDate: '2026-12-04T23:00:00+03:00',
    isVip: false,
    expectedOnline: '',
    features: [
      '1-160 Seviye & 14 Bölümlük Kılavuz',
      'Hükümdar Kuşağı (%1-%25), Rün & Tılsım',
      '180 Slot Offline Shop + Remote Shop',
      'Metin Sırası (3→7 Taş) & 2 Hesap Farm Limiti',
      '10 Zindan, Battle Pass & Canlı Sesli Sohbet',
    ],
    systems: {
      lycan: false,
      simya: false,
      kusak: true,
      offlineShop: true,
      otoAv: false,
      kemer: false,
    },
    description:
      'Athera2 – Echoes of a Fallen Age, 1-160 seviye sınırı ve 64-bit istemcisiyle 4 Aralık Cuma 21:00 CET (23:00 TSİ)\'de açılıyor. 4 klasik sınıf, %1-%25 emişli Hükümdar Kuşağı, Simya yerine Rün, Ruh Taşı Ustalığı ve Tılsım sistemleri, 14 bölümlük Kılavuz, PC başı 2 hesap Çoklu Farm Bloğu, Shift+sağ tık Metin Sırası (3→7 taş), 90\'dan 180 slota genişletilebilir Offline Shop + Remote Shop, 10 zindan ve 6 farm haritası, kalıcı Çiğler & Biyolog, 20 seviyeli Battle Pass, Lv60 6 becerili Pet, Gardırop + Parıltı Boyama, 50.000 eşya yığını, Canlı Sesli Sohbet ve 6 dil (Türkçe dahil) desteği sunuyor.',
    discordUrl: 'https://discord.gg/CuNPzAb24G',
    websiteUrl: 'https://athera2.xyz/presentation/tr',
    accentHue: 'crimson',
    likes: 0,
    clicks: 0,
    views: 0,
    ratingAvg: 0,
    status: 'approved',
  },
];
