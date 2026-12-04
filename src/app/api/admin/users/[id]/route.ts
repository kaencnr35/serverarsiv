import { NextResponse } from 'next/server';
import { requireAdminUser } from '@/server/auth';
import { ADMIN_USER_ID } from '@/server/crypto';
import { mutateDb } from '@/server/db';
import { UserRole } from '@/types/server';

const ALLOWED_ROLES: UserRole[] = ['Üye', 'Lonca Lideri', 'Sunucu Sahibi'];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      role?: string;
      emailVerified?: boolean;
    };
    if (id === ADMIN_USER_ID) {
      return NextResponse.json({ ok: false, error: 'Geçersiz rol veya hesap.' }, { status: 400 });
    }
    const wantsRole = body.role !== undefined;
    const wantsVerify = body.emailVerified === true;
    if ((!wantsRole && !wantsVerify) || (wantsRole && !ALLOWED_ROLES.includes(body.role as UserRole))) {
      return NextResponse.json({ ok: false, error: 'Geçersiz rol veya hesap.' }, { status: 400 });
    }

    const updated = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === id);
      if (!target) return false;
      if (wantsRole) target.role = body.role as UserRole;
      if (wantsVerify) {
        target.emailVerified = true;
        target.verifyTokenHash = undefined;
        target.verifyExpiresAt = undefined;
      }
      return true;
    });

    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Üye bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('PATCH /api/admin/users/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Rol güncellenemedi.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const { id } = await context.params;
    if (id === ADMIN_USER_ID) {
      return NextResponse.json({ ok: false, error: 'Yönetici hesabı silinemez.' }, { status: 400 });
    }

    const deleted = await mutateDb((db) => {
      const before = db.users.length;
      db.users = db.users.filter((u) => u.id !== id);
      db.sessions = db.sessions.filter((s) => s.userId !== id);
      return db.users.length < before;
    });

    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Üye bulunamadı.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/users/[id] failed:', err);
    return NextResponse.json({ ok: false, error: 'Üye silinemedi.' }, { status: 500 });
  }
}
