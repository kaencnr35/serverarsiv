import { NextResponse } from 'next/server';
import { KINGDOMS } from '@/data/guilds';
import { sanitizeText } from '@/lib/security';
import { getAuthenticatedUser } from '@/server/auth';
import { mutateDb, toPublicUser } from '@/server/db';
import { CharacterClass, Kingdom, UserRole } from '@/types/server';

const CLASSES: CharacterClass[] = ['Savaşçı', 'Ninja', 'Sura', 'Şaman', 'Lycan'];
const ALLOWED_ROLES: UserRole[] = ['Üye', 'Lonca Lideri', 'Sunucu Sahibi'];

export async function PATCH(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json({ ok: false, error: 'Oturum açık değil.' }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      username?: string;
      kingdom?: string;
      favoriteClass?: string;
      role?: string;
      discordTag?: string;
      bio?: string;
      toggleSaveServerSlug?: string;
      toggleSaveGuideSlug?: string;
    };

    const result = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === authUser.id);
      if (!target) return { ok: false as const, error: 'Hesap bulunamadı.' };

      if (typeof body.toggleSaveServerSlug === 'string') {
        const slug = sanitizeText(body.toggleSaveServerSlug, 64);
        const exists = target.savedServerSlugs.includes(slug);
        target.savedServerSlugs = exists
          ? target.savedServerSlugs.filter((s) => s !== slug)
          : [slug, ...target.savedServerSlugs];
        return { ok: true as const, user: toPublicUser(target), added: !exists };
      }

      if (typeof body.toggleSaveGuideSlug === 'string') {
        const slug = sanitizeText(body.toggleSaveGuideSlug, 96);
        const exists = target.savedGuideSlugs.includes(slug);
        target.savedGuideSlugs = exists
          ? target.savedGuideSlugs.filter((s) => s !== slug)
          : [slug, ...target.savedGuideSlugs];
        return { ok: true as const, user: toPublicUser(target), added: !exists };
      }

      if (typeof body.username === 'string') {
        const cleanUser = sanitizeText(body.username, 32);
        if (cleanUser.length < 3) {
          return { ok: false as const, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
        }
        const dup = db.users.some(
          (u) => u.id !== target.id && u.username.toLowerCase() === cleanUser.toLowerCase()
        );
        if (dup) {
          return { ok: false as const, error: 'Bu kullanıcı adı başka bir üyede kayıtlı.' };
        }
        target.username = cleanUser;
      }

      if (body.kingdom && KINGDOMS.includes(body.kingdom as Kingdom)) {
        target.kingdom = body.kingdom as Kingdom;
      }
      if (body.favoriteClass && CLASSES.includes(body.favoriteClass as CharacterClass)) {
        target.favoriteClass = body.favoriteClass as CharacterClass;
      }
      if (target.role !== 'Yönetici' && body.role && ALLOWED_ROLES.includes(body.role as UserRole)) {
        target.role = body.role as UserRole;
      }
      if (typeof body.discordTag === 'string') {
        target.discordTag = sanitizeText(body.discordTag, 48);
      }
      if (typeof body.bio === 'string') {
        target.bio = sanitizeText(body.bio, 360);
      }

      return { ok: true as const, user: toPublicUser(target) };
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error('PATCH /api/auth/profile failed:', err);
    return NextResponse.json({ ok: false, error: 'Profil güncellenemedi.' }, { status: 500 });
  }
}
