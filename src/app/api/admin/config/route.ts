import { NextResponse } from 'next/server';
import { sanitizeText } from '@/lib/security';
import {
  normalizeStats,
  sanitizeNotifications,
  sanitizeSiteSettings,
} from '@/lib/siteContent';
import { requireAdminUser } from '@/server/auth';
import { mutateDb } from '@/server/db';

export async function PUT(request: Request) {
  try {
    const admin = await requireAdminUser();
    if (!admin) {
      return NextResponse.json({ ok: false, error: 'Yönetici yetkisi gerekir.' }, { status: 403 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      statsTitle?: unknown;
      stats?: unknown;
      settings?: unknown;
      notifications?: unknown;
    };

    const updated = await mutateDb((db) => {
      if (typeof body.statsTitle === 'string') {
        db.statsTitle = sanitizeText(body.statsTitle, 32) || 'İstatistikler';
      }
      if (body.stats !== undefined) {
        db.stats = normalizeStats(body.stats);
      }
      if (body.settings !== undefined) {
        db.settings = sanitizeSiteSettings(body.settings);
      }
      if (body.notifications !== undefined) {
        db.notifications = sanitizeNotifications(body.notifications);
      }
      return {
        statsTitle: db.statsTitle,
        stats: db.stats,
        settings: db.settings,
        notifications: db.notifications,
      };
    });

    return NextResponse.json({ ok: true, ...updated });
  } catch (err) {
    console.error('PUT /api/admin/config failed:', err);
    return NextResponse.json({ ok: false, error: 'Ayarlar kaydedilemedi.' }, { status: 500 });
  }
}
