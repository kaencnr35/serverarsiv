export type LevelRange = '1-99' | '1-105' | '55-120' | '65-250' | '1-120';

export type ServerType = 'Emek' | 'Farm' | "WS'lik";

export type AccentHue = 'amber' | 'orange' | 'crimson' | 'emerald';

export type Kingdom = 'Shinsoo' | 'Chunjo' | 'Jinno';

export type CharacterClass = 'Savaşçı' | 'Ninja' | 'Sura' | 'Şaman' | 'Lycan';

export type UserRole = 'Üye' | 'Lonca Lideri' | 'Sunucu Sahibi' | 'Yönetici';

export type RecruitStatus = 'Alımlar Açık' | 'Seçkin Alım' | 'Alımlar Kapalı';

export type ListingStatus = 'approved' | 'pending' | 'rejected';

export type ServerPopulation = 'dolu' | 'aktif' | 'sakin' | 'kapandi';

export type StreamPlatform = 'youtube' | 'kick' | 'twitch';

export interface StreamerItem {
  id: string;
  name: string;
  platform: StreamPlatform;
  channelUrl: string;
  /** YouTube video bağlantısı (varsa sitede oynatılır). */
  videoUrl?: string;
  videoTitle: string;
  serverSlug?: string;
  serverName?: string;
  /** Yayının / serverda başlama zamanı (ISO). */
  startsAt?: string;
  isLive: boolean;
  createdAt: string;
}

export interface GiveawayItem {
  id: string;
  title: string;
  prize: string;
  sponsor: string;
  sponsorUrl?: string;
  endsAt: string;
  status: 'active' | 'ended';
  entryCount: number;
  /** Giriş yapmış kullanıcı katıldıysa true. */
  joined?: boolean;
  winnerName?: string;
  createdAt: string;
}

export interface TeamPost {
  id: string;
  authorId: string;
  authorName: string;
  /** oyuncu: ekip/lonca arayan oyuncu, ekip: oyuncu arayan ekip. */
  kind: 'oyuncu' | 'ekip';
  serverName: string;
  characterClass: string;
  activeHours: string;
  discordTag: string;
  note: string;
  createdAt: string;
  expiresAt: string;
}

export interface SiteNotification {
  id: string;
  title: string;
  message: string;
  href?: string;
  badge?: string;
  active: boolean;
  createdAt: string;
}

export interface ServerSystems {
  lycan: boolean;
  simya: boolean;
  kusak: boolean;
  offlineShop: boolean;
  otoAv: boolean;
  kemer: boolean;
}

export interface DesignAssetMeta {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  category: 'logo' | 'banner' | 'design-pack';
}

export interface GuildApplication {
  guildId: string;
  applicantId: string;
  applicantUsername: string;
  applicantClass: CharacterClass;
  applicantKingdom: Kingdom;
  discordTag: string;
  note: string;
  appliedAt: string;
}

export interface ServerReview {
  id: string;
  serverSlug: string;
  authorName: string;
  authorRole: UserRole;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ServerItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  logoUrl?: string;
  bannerUrl?: string;
  bannerIsVideo?: boolean;
  promoVideoUrl?: string;
  promoVideoTitle?: string;
  designAssets?: DesignAssetMeta[];
  levelRange: LevelRange;
  type: ServerType;
  openingDate: string;
  isVip: boolean;
  vipTier?: 'EFSANE' | 'ALTIN';
  prizePool?: string;
  expectedOnline: string;
  features: string[];
  systems: ServerSystems;
  description: string;
  discordUrl: string;
  websiteUrl: string;
  accentHue: AccentHue;
  likes: number;
  clicks: number;
  views: number;
  ratingAvg: number;
  mobileSupport?: boolean;
  /** Açıldıktan sonraki canlı doluluk durumu (yönetici belirler). */
  population?: ServerPopulation;
  status?: ListingStatus;
  submittedBy?: string;
  initialReviews?: ServerReview[];
}

export interface AddServerInput {
  name: string;
  tagline: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  bannerIsVideo?: boolean;
  promoVideoUrl?: string;
  promoVideoTitle?: string;
  designAssets?: DesignAssetMeta[];
  levelRange: LevelRange;
  type: ServerType;
  openingDate: string;
  isVip: boolean;
  vipTier?: 'EFSANE' | 'ALTIN';
  prizePool?: string;
  expectedOnline?: string;
  mobileSupport?: boolean;
  features?: string[];
  systems?: ServerSystems;
  discordUrl?: string;
  websiteUrl?: string;
}

export type GuideCategory =
  | 'Başlangıç & Kasılma'
  | 'Farm, Balıkçılık & Ekonomi'
  | 'Sınıf & Efsun Rehberleri'
  | 'Sistemler & Geliştirme'
  | 'Zindan & Boss Rehberleri'
  | 'Ekipman & İtem Rehberi'
  | 'Meslek & Yan Beceriler'
  | 'Teknik Yardım & Hata Çözümleri'
  | 'Sunucu Kurulum & Geliştirme';

export type GuideDifficulty = 'Başlangıç' | 'Orta' | 'İleri' | 'Geliştirici';

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
  tip?: string;
}

export interface GuideItem {
  id: string;
  slug: string;
  title: string;
  category: GuideCategory;
  difficulty: GuideDifficulty;
  readTime: string;
  updatedLabel: string;
  summary: string;
  tags: string[];
  highlights: string[];
  sections: GuideSection[];
}

export interface GuildItem {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  promoVideoUrl?: string;
  promoVideoTitle?: string;
  designAssets?: DesignAssetMeta[];
  kingdom: Kingdom;
  leader: string;
  targetServer: string;
  serverStyle: LevelRange | "WS'lik";
  memberCount?: number;
  recruitStatus: RecruitStatus;
  foundedYear: string;
  description: string;
  requirements: string[];
  achievements: string[];
  discordUrl: string;
  isFeatured?: boolean;
  status?: ListingStatus;
  submittedBy?: string;
}

export interface AddGuildInput {
  name: string;
  logoUrl?: string;
  promoVideoUrl?: string;
  promoVideoTitle?: string;
  designAssets?: DesignAssetMeta[];
  kingdom: Kingdom;
  leader: string;
  targetServer: string;
  serverStyle: LevelRange | "WS'lik";
  recruitStatus: RecruitStatus;
  description: string;
  requirements: string[];
  discordUrl?: string;
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  /** false ise e-posta onayı bekliyor; tanımsız (eski hesap) onaylı sayılır. */
  emailVerified?: boolean;
  kingdom: Kingdom;
  favoriteClass: CharacterClass;
  role: UserRole;
  bio: string;
  discordTag: string;
  joinedDate: string;
  savedServerSlugs: string[];
  savedGuideSlugs: string[];
  appliedGuildIds: string[];
  guildApplications: GuildApplication[];
}
