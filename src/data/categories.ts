import { isWithinNextSevenDays } from '@/data/servers';
import { LevelRange, ServerItem, ServerType } from '@/types/server';

export interface CategoryDefinition {
  slug: string;
  title: string;
  h1: string;
  description: string;
  seoParagraph: string;
  filter: {
    levelRange?: LevelRange;
    type?: ServerType;
    onlyThisWeek?: boolean;
    onlyMobile?: boolean;
    onlyVip?: boolean;
    onlyActiveFull?: boolean;
  };
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    slug: '1-99-emek-serverler',
    title: '1-99 Emek Metin2 PvP Serverler (2026 Güncel Liste)',
    h1: '1-99 Emek Metin2 PvP Sunucuları',
    description:
      'En yeni 1-99 oldschool ve orta emek Metin2 PvP serverler, canlı açılış geri sayımları, drop dengesi ve aktif lonca vitrinleri ServerArşiv listesinde.',
    seoParagraph:
      '1-99 emek Metin2 PvP sunucuları, klasik Metin2 oynanışını özleyen oyuncular için sade beceri ve efsun ilerleyişi sunar. Piyasası uzun süre korunan, simya ve karmaşık eklentilerden uzak sezonları takvim üzerinden takip ederek açılış anına hazır girebilirsiniz.',
    filter: { levelRange: '1-99', type: 'Emek' },
  },
  {
    slug: '1-105-emek-serverler',
    title: '1-105 Orta Emek Metin2 PvP Serverler',
    h1: '1-105 Emek Metin2 PvP Sunucuları',
    description:
      'Güncel 1-105 orta emek Metin2 PvP server açılış takvimi, ödül havuzları, aktif sistemler ve lonca alım ilanları.',
    seoParagraph:
      '1-105 seviye aralığındaki orta emek sunucular; BETA dönüşümleri, Nemere ve Razadör zindanları ile dengeli bir PvM ve PvP temposu sunar. Açılış öncesi kayıt ve tanıtım videolarını bu sayfadan tek bakışta karşılaştırabilirsiniz.',
    filter: { levelRange: '1-105', type: 'Emek' },
  },
  {
    slug: '1-120-farm-serverler',
    title: '1-120 Farm Metin2 PvP Serverler',
    h1: '1-120 Farm Metin2 PvP Sunucuları',
    description:
      'Yüksek hasar ve zindan odaklı 1-120 farm Metin2 PvP serverler, oto av, çevrimdışı pazar ve kuşak sistemleriyle listelenir.',
    seoParagraph:
      '1-120 farm yapısı, gelişmiş zindan rotaları, yüksek boss hasarı ve hızlı eşya dönüşümleri arayan oyuncuların favorisidir. Çevrimdışı pazar ve otomatik av destekli en yeni 1-120 sunucular burada toplanır.',
    filter: { levelRange: '1-120', type: 'Farm' },
  },
  {
    slug: '55-120-farm-serverler',
    title: '55-120 Farm Metin2 PvP Serverler',
    h1: '55-120 Farm Metin2 PvP Sunucuları',
    description:
      'Başlangıçtan itibaren yoğun boss ve metin kesimi sunan en güncel 55-120 farm Metin2 PvP server listesi.',
    seoParagraph:
      '55-120 farm sunucuları, düşük seviye görevlerle vakit kaybetmeden doğrudan orta-üst seviye farma ve nesne geliştirme temposuna girmek isteyen oyuncular için idealdir.',
    filter: { levelRange: '55-120', type: 'Farm' },
  },
  {
    slug: 'wslik-serverler',
    title: "WS'lik Metin2 PvP Serverler (Düello & Turnuva)",
    h1: "WS'lik Metin2 PvP Sunucuları",
    description:
      "Hazır efsun, hızlı level ve lonca turnuvaları sunan en güncel WS'lik Metin2 PvP sunucuları.",
    seoParagraph:
      "WS'lik Metin2 PvP sunucuları, uzun farm süreçleri yerine doğrudan 1v1 düello, krallık savaşı ve ödüllü lonca turnuvalarına odaklanır. Biyolog ve temel ekipmanların hazır geldiği sezonları buradan inceleyebilirsiniz.",
    filter: { type: "WS'lik" },
  },
  {
    slug: 'bu-hafta-acilacaklar',
    title: 'Bu Hafta Açılacak Metin2 PvP Serverler',
    h1: 'Bu Hafta Açılacak Metin2 PvP Sunucuları',
    description:
      'Önümüzdeki 7 gün içinde açılacak tüm yeni Metin2 PvP sunucuları, saatlik canlı geri sayım ve lonca vitrinleri.',
    seoParagraph:
      'Yaklaşan açılış takvimi, yeni bir sezona tam başlangıç saatinde katılmak ve ilk piyasa fırsatlarını kaçırmamak isteyen ekipler için önümüzdeki 7 günlük tüm onaylı açılışları sıralar.',
    filter: { onlyThisWeek: true },
  },
  {
    slug: 'mobil-metin2-serverler',
    title: 'Mobil Uyumlu (Android / iOS) Metin2 PvP Serverler',
    h1: 'Mobil Uyumlu Metin2 PvP Sunucuları',
    description:
      'Telefondan ve bilgisayardan ortak oynanabilen mobil uyumlu (Android / iOS) Metin2 PvP serverler.',
    seoParagraph:
      'Mobil uyumlu Metin2 PvP sunucuları sayesinde bilgisayar başında olmadığınız anlarda da Android veya iOS istemcisiyle pazar kontrolü yapabilir, karakterinizi ve farm rotanızı kesintisiz sürdürebilirsiniz.',
    filter: { onlyMobile: true },
  },
  {
    slug: 'aktif-dolu-sunucular',
    title: 'Aktif Dolu Metin2 PvP Serverler (Canlı Pazar & Oyuncu)',
    h1: 'Aktif Dolu Metin2 PvP Sunucuları',
    description:
      'Şu anda açık, pazarı canlı ve yüksek oyuncu yoğunluğuna sahip güncel aktif dolu Metin2 PvP sunucuları.',
    seoParagraph:
      'Yeni açılış beklemek yerine hemen giriş yapıp canlı ticaret ve lonca rekabetine katılmak isteyen oyuncular için aktif ve dolu olarak işaretlenen sunucular burada listelenir.',
    filter: { onlyActiveFull: true },
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function filterServersByCategory(
  servers: ServerItem[],
  category: CategoryDefinition,
  nowMs?: number
): ServerItem[] {
  const { levelRange, type, onlyThisWeek, onlyMobile, onlyVip, onlyActiveFull } = category.filter;
  return servers.filter((server) => {
    if ((server.status ?? 'approved') !== 'approved') return false;
    if (levelRange && server.levelRange !== levelRange) return false;
    if (type && server.type !== type) return false;
    if (onlyMobile && !server.mobileSupport) return false;
    if (onlyVip && !server.isVip) return false;
    if (onlyActiveFull && server.population !== 'dolu' && server.population !== 'aktif') {
      return false;
    }
    if (onlyThisWeek && !isWithinNextSevenDays(server.openingDate, nowMs)) return false;
    return true;
  });
}
