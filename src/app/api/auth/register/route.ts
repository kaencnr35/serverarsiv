import { NextResponse } from 'next/server';
import { KINGDOMS } from '@/data/guilds';
import { isValidEmail, sanitizeText } from '@/lib/security';
import { createSessionForUser, getClientIp } from '@/server/auth';
import { formatDateTrServer, hashPasswordServer } from '@/server/crypto';
import { mutateDb, StoredServerUser, toPublicUser } from '@/server/db';
import { getBaseUrl } from '@/server/mailer';
import { verifyTurnstileToken } from '@/server/turnstile';
import { isDisposableEmail, issueVerificationEmail } from '@/server/verification';
import { CharacterClass, Kingdom, UserRole } from '@/types/server';

const CLASSES: CharacterClass[] = ['Savaşçı', 'Ninja', 'Sura', 'Şaman', 'Lycan'];
const ALLOWED_REG_ROLES: UserRole[] = ['Üye', 'Lonca Lideri', 'Sunucu Sahibi'];

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      username?: string;
      email?: string;
      password?: string;
      kingdom?: string;
      favoriteClass?: string;
      role?: string;
      discordTag?: string;
      turnstileToken?: string;
    };

    const username = sanitizeText(String(body.username ?? ''), 32);
    const email = sanitizeText(String(body.email ?? ''), 160).toLowerCase();
    const password = String(body.password ?? '');

    if (username.length < 3) {
      return NextResponse.json(
        { ok: false, error: 'Kullanıcı adı en az 3 karakter olmalıdır.' },
        { status: 400 }
      );
    }
    if (body.role === 'Yönetici') {
      return NextResponse.json({ ok: false, error: 'Bu rol seçilemez.' }, { status: 403 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: 'Geçerli bir e-posta adresi girin.' },
        { status: 400 }
      );
    }
    if (isDisposableEmail(email)) {
      return NextResponse.json(
        { ok: false, error: 'Geçici (tek kullanımlık) e-posta adresleriyle kayıt olunamaz.' },
        { status: 400 }
      );
    }
    if (password.length < 6 || password.length > 128) {
      return NextResponse.json(
        { ok: false, error: 'Şifreniz 6 ile 128 karakter arasında olmalıdır.' },
        { status: 400 }
      );
    }

    const ip = await getClientIp();
    const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ ok: false, error: turnstile.error }, { status: 400 });
    }

    const kingdom: Kingdom = KINGDOMS.includes(body.kingdom as Kingdom)
      ? (body.kingdom as Kingdom)
      : 'Shinsoo';
    const favoriteClass: CharacterClass = CLASSES.includes(body.favoriteClass as CharacterClass)
      ? (body.favoriteClass as CharacterClass)
      : 'Savaşçı';
    const role: UserRole = ALLOWED_REG_ROLES.includes(body.role as UserRole)
      ? (body.role as UserRole)
      : 'Üye';

    const { salt, hash } = hashPasswordServer(password);

    const created = await mutateDb<{ ok: true; user: StoredServerUser } | { ok: false; error: string }>((db) => {
      const exists = db.users.some(
        (u) =>
          u.email.toLowerCase() === email ||
          u.username.toLowerCase() === username.toLowerCase()
      );
      if (exists) {
        return { ok: false, error: 'Bu kullanıcı adı veya e-posta zaten kayıtlı.' };
      }

      const newUser: StoredServerUser = {
        id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        username,
        email,
        emailVerified: false,
        passwordSalt: salt,
        passwordHash: hash,
        kingdom,
        favoriteClass,
        role,
        bio: sanitizeText(
          `${kingdom} krallığında ${favoriteClass} karakteriyle mücadele ediyorum.`,
          360
        ),
        discordTag: sanitizeText(String(body.discordTag ?? ''), 48),
        joinedDate: formatDateTrServer(),
        savedServerSlugs: [],
        savedGuideSlugs: [],
        appliedGuildIds: [],
        guildApplications: [],
      };
      db.users.push(newUser);
      return { ok: true, user: newUser };
    });

    if (!created.ok) {
      return NextResponse.json({ ok: false, error: created.error }, { status: 409 });
    }

    await createSessionForUser(created.user.id);
    const mail = await issueVerificationEmail(created.user.id, getBaseUrl(request));
    return NextResponse.json(
      {
        ok: true,
        user: toPublicUser(created.user),
        verificationMailSent: mail.ok,
        verificationMailError: mail.ok ? undefined : mail.error,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/auth/register failed:', err);
    return NextResponse.json({ ok: false, error: 'Kayıt tamamlanamadı.' }, { status: 500 });
  }
}
