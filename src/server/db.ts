import { existsSync, mkdirSync } from 'node:fs';
import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import { INITIAL_GIVEAWAYS, INITIAL_STREAMERS } from '@/data/community';
import { INITIAL_GUILDS } from '@/data/guilds';
import { INITIAL_SERVERS } from '@/data/servers';
import {
  DEFAULT_NOTIFICATIONS,
  DEFAULT_SETTINGS,
  DEFAULT_STATS,
  SiteSettings,
  SiteStat,
} from '@/lib/siteContent';
import {
  GiveawayItem,
  GuildItem,
  ServerItem,
  ServerReview,
  SiteNotification,
  StreamerItem,
  TeamPost,
  UserAccount,
} from '@/types/server';
import { ADMIN_USER_ID, ADMIN_USERNAME, getAdminCredentialsSeed } from './crypto';

export interface StoredServerUser extends UserAccount {
  passwordSalt: string;
  passwordHash: string;
  /** E-posta onay tokeni (yalnızca SHA-256 özeti saklanır). */
  verifyTokenHash?: string;
  verifyExpiresAt?: number;
  /** Son 24 saatte gönderilen onay maili zamanları (hız sınırı için). */
  verifySendLog?: number[];
  resetTokenHash?: string;
  resetExpiresAt?: number;
  resetSendLog?: number[];
}

export interface StoredGiveaway
  extends Omit<GiveawayItem, 'entryCount' | 'joined' | 'status'> {
  entries: string[];
  winnerId?: string;
}

export interface StoredSession {
  tokenHash: string;
  userId: string;
  expiresAt: number;
}

export interface DatabaseState {
  servers: ServerItem[];
  guilds: GuildItem[];
  users: StoredServerUser[];
  sessions: StoredSession[];
  reviews: ServerReview[];
  votes: Record<string, string[]>;
  notifications: SiteNotification[];
  statsTitle: string;
  stats: SiteStat[];
  settings: SiteSettings;
  streamers: StreamerItem[];
  giveaways: StoredGiveaway[];
  teamPosts: TeamPost[];
}

function createInitialDb(): DatabaseState {
  const adminCreds = getAdminCredentialsSeed();
  const adminUser: StoredServerUser = {
    id: ADMIN_USER_ID,
    username: ADMIN_USERNAME,
    email: 'admin@serverarsiv.com',
    passwordSalt: adminCreds.salt,
    passwordHash: adminCreds.hash,
    kingdom: 'Shinsoo',
    favoriteClass: 'Savaşçı',
    role: 'Yönetici',
    bio: 'ServerArşiv site yönetimi.',
    discordTag: '',
    joinedDate: '01 Aralık 2026',
    savedServerSlugs: [],
    savedGuideSlugs: [],
    appliedGuildIds: [],
    guildApplications: [],
  };

  return {
    servers: INITIAL_SERVERS.map((s) => ({ ...s, status: s.status ?? 'approved' })),
    guilds: INITIAL_GUILDS.map((g) => ({ ...g, status: g.status ?? 'approved' })),
    users: [adminUser],
    sessions: [],
    reviews: [],
    votes: {},
    notifications: DEFAULT_NOTIFICATIONS,
    statsTitle: 'İstatistikler',
    stats: DEFAULT_STATS,
    settings: DEFAULT_SETTINGS,
    streamers: INITIAL_STREAMERS.map((s) => ({ ...s })),
    giveaways: INITIAL_GIVEAWAYS.map((g) => ({ ...g, entries: [...g.entries] })),
    teamPosts: [],
  };
}

function ensureAdminSeeded(state: DatabaseState): DatabaseState {
  const adminCreds = getAdminCredentialsSeed();
  const adminExists = state.users.some((u) => u.id === ADMIN_USER_ID);
  if (adminExists) {
    state.users = state.users.map((u) =>
      u.id === ADMIN_USER_ID
        ? { ...u, passwordSalt: adminCreds.salt, passwordHash: adminCreds.hash, role: 'Yönetici' }
        : u
    );
  } else {
    state.users.unshift({
      id: ADMIN_USER_ID,
      username: ADMIN_USERNAME,
      email: 'admin@serverarsiv.com',
      passwordSalt: adminCreds.salt,
      passwordHash: adminCreds.hash,
      kingdom: 'Shinsoo',
      favoriteClass: 'Savaşçı',
      role: 'Yönetici',
      bio: 'ServerArşiv site yönetimi.',
      discordTag: '',
      joinedDate: '01 Aralık 2026',
      savedServerSlugs: [],
      savedGuideSlugs: [],
      appliedGuildIds: [],
      guildApplications: [],
    });
  }
  const now = Date.now();
  state.sessions = (state.sessions ?? []).filter((s) => s.expiresAt > now);
  return state;
}

export function toPublicUser(user: StoredServerUser): UserAccount {
  const {
    passwordSalt,
    passwordHash,
    verifyTokenHash,
    verifyExpiresAt,
    verifySendLog,
    resetTokenHash,
    resetExpiresAt,
    resetSendLog,
    ...rest
  } = user;
  void passwordSalt;
  void passwordHash;
  void verifyTokenHash;
  void verifyExpiresAt;
  void verifySendLog;
  void resetTokenHash;
  void resetExpiresAt;
  void resetSendLog;
  return { ...rest, emailVerified: rest.emailVerified !== false };
}

/* ------------------------------------------------------------------ */
/* Dual Storage Adapter: PostgreSQL (DATABASE_URL) or Local Atomic JSON */
/* ------------------------------------------------------------------ */

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'serverarsiv-db.json');

let localQueue: Promise<unknown> = Promise.resolve();
let pgPool: Pool | null = null;
let pgSchemaReady = false;

function getPgPool(): Pool | null {
  const conn = process.env.DATABASE_URL?.trim();
  if (!conn) return null;
  if (!pgPool) {
    const isLocal = conn.includes('localhost') || conn.includes('127.0.0.1');
    pgPool = new Pool({
      connectionString: conn,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pgPool;
}

async function ensurePgSchema(pool: Pool): Promise<void> {
  if (pgSchemaReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sa_kv_store (
      id TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  pgSchemaReady = true;
}

function hydrateDbState(parsed: Partial<DatabaseState>): DatabaseState {
  const seed = createInitialDb();
  const base: DatabaseState = {
    ...seed,
    ...parsed,
    servers: Array.isArray(parsed.servers) ? parsed.servers : seed.servers,
    guilds: Array.isArray(parsed.guilds) ? parsed.guilds : seed.guilds,
    users: Array.isArray(parsed.users) ? parsed.users : seed.users,
    sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    votes: parsed.votes && typeof parsed.votes === 'object' && !Array.isArray(parsed.votes) ? parsed.votes : {},
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : seed.notifications,
    statsTitle: typeof parsed.statsTitle === 'string' ? parsed.statsTitle : seed.statsTitle,
    stats: Array.isArray(parsed.stats) ? parsed.stats : seed.stats,
    streamers: Array.isArray(parsed.streamers) ? parsed.streamers : seed.streamers,
    giveaways: Array.isArray(parsed.giveaways) ? parsed.giveaways : seed.giveaways,
    teamPosts: Array.isArray(parsed.teamPosts) ? parsed.teamPosts : [],
    settings:
      parsed.settings && typeof parsed.settings === 'object'
        ? {
            ...seed.settings,
            ...parsed.settings,
            ads: {
              ...seed.settings.ads,
              ...(parsed.settings.ads ?? {}),
            },
          }
        : seed.settings,
  };
  return ensureAdminSeeded(base);
}

async function readLocalDb(): Promise<DatabaseState> {
  try {
    if (!existsSync(DB_FILE)) {
      const seed = createInitialDb();
      await writeLocalDb(seed);
      return seed;
    }
    const raw = await readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    return hydrateDbState(parsed);
  } catch {
    const seed = createInitialDb();
    await writeLocalDb(seed);
    return seed;
  }
}

async function writeLocalDb(state: DatabaseState): Promise<void> {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmp = `${DB_FILE}.tmp.${process.pid}.${Date.now()}`;
  await writeFile(tmp, JSON.stringify(state), 'utf8');
  await rename(tmp, DB_FILE);
}

export async function readDb(): Promise<DatabaseState> {
  const pool = getPgPool();
  if (!pool) {
    return readLocalDb();
  }
  await ensurePgSchema(pool);
  const res = await pool.query<{ payload: Partial<DatabaseState> }>(
    `SELECT payload FROM sa_kv_store WHERE id = 'main' LIMIT 1`
  );
  if (res.rows.length === 0) {
    const seed = createInitialDb();
    await pool.query(
      `INSERT INTO sa_kv_store (id, payload) VALUES ('main', $1::jsonb) ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(seed)]
    );
    return seed;
  }
  return hydrateDbState(res.rows[0].payload ?? {});
}

export async function mutateDb<T>(
  mutator: (db: DatabaseState) => T | Promise<T>
): Promise<T> {
  const pool = getPgPool();
  if (!pool) {
    const run = localQueue.then(async () => {
      const db = await readLocalDb();
      const result = await mutator(db);
      await writeLocalDb(db);
      return result;
    });
    localQueue = run.catch(() => undefined);
    return run;
  }

  await ensurePgSchema(pool);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const res = await client.query<{ payload: DatabaseState }>(
      `SELECT payload FROM sa_kv_store WHERE id = 'main' FOR UPDATE`
    );
    let db: DatabaseState;
    if (res.rows.length === 0) {
      db = createInitialDb();
      await client.query(
        `INSERT INTO sa_kv_store (id, payload) VALUES ('main', $1::jsonb)`,
        [JSON.stringify(db)]
      );
    } else {
      db = hydrateDbState(res.rows[0].payload ?? {});
    }
    const result = await mutator(db);
    await client.query(
      `UPDATE sa_kv_store SET payload = $1::jsonb, updated_at = NOW() WHERE id = 'main'`,
      [JSON.stringify(db)]
    );
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

export interface BootstrapPayload {
  servers: ServerItem[];
  guilds: GuildItem[];
  likedServerSlugs: string[];
  reviewsBySlug: Record<string, ServerReview[]>;
  notifications: SiteNotification[];
  statsTitle: string;
  stats: SiteStat[];
  settings: SiteSettings;
  memberCount: number;
  accounts: UserAccount[];
  streamers: StreamerItem[];
  giveaways: GiveawayItem[];
  teamPosts: TeamPost[];
}

export function toPublicGiveaway(g: StoredGiveaway, userId?: string | null): GiveawayItem {
  const ended = Boolean(g.winnerName) || Date.parse(g.endsAt) <= Date.now();
  return {
    id: g.id,
    title: g.title,
    prize: g.prize,
    sponsor: g.sponsor,
    sponsorUrl: g.sponsorUrl,
    endsAt: g.endsAt,
    status: ended ? 'ended' : 'active',
    entryCount: g.entries.length,
    joined: userId ? g.entries.includes(userId) : false,
    winnerName: g.winnerName,
    createdAt: g.createdAt,
  };
}

export async function buildBootstrapPayload(
  user: StoredServerUser | null,
  voterKey: string
): Promise<BootstrapPayload> {
  const db = await readDb();
  const isAdmin = user?.role === 'Yönetici';

  const visibleServers = db.servers.filter(
    (s) => isAdmin || (s.status ?? 'approved') === 'approved' || (user && s.submittedBy === user.id)
  );
  const visibleGuilds = db.guilds.filter(
    (g) => isAdmin || (g.status ?? 'approved') === 'approved' || (user && g.submittedBy === user.id)
  );

  const likedServerSlugs: string[] = [];
  for (const [slug, voters] of Object.entries(db.votes)) {
    if (voters.includes(voterKey)) {
      likedServerSlugs.push(slug);
    }
  }

  const reviewsBySlug: Record<string, ServerReview[]> = {};
  for (const rev of db.reviews) {
    if (!reviewsBySlug[rev.serverSlug]) reviewsBySlug[rev.serverSlug] = [];
    reviewsBySlug[rev.serverSlug].push(rev);
  }

  const visibleNotifications = isAdmin
    ? db.notifications
    : db.notifications.filter((n) => n.active);

  const memberCount = Math.max(0, db.users.filter((u) => u.id !== ADMIN_USER_ID).length);

  const now = Date.now();
  const teamPosts = db.teamPosts
    .filter((p) => Date.parse(p.expiresAt) > now)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return {
    servers: visibleServers,
    guilds: visibleGuilds,
    likedServerSlugs,
    reviewsBySlug,
    notifications: visibleNotifications,
    statsTitle: db.statsTitle,
    stats: db.stats,
    settings: db.settings,
    memberCount,
    accounts: isAdmin ? db.users.map(toPublicUser) : [],
    streamers: db.streamers,
    giveaways: db.giveaways.map((g) => toPublicGiveaway(g, user?.id)),
    teamPosts,
  };
}
