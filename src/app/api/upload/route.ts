import { NextResponse } from 'next/server';
import { verifiedGate } from '@/server/apiHelpers';
import { getAuthenticatedUser } from '@/server/auth';
import { storeUploadedMedia } from '@/server/storage';

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json(
        { ok: false, error: 'Dosya yüklemek için giriş yapmalısınız.' },
        { status: 401 }
      );
    }

    const gate = verifiedGate(authUser);
    if (gate) return gate;

    const formData = await request.formData().catch(() => null);
    const file = formData?.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: 'Geçerli bir dosya bulunamadı.' }, { status: 400 });
    }

    const stored = await storeUploadedMedia(file);
    if (!stored.ok) {
      return NextResponse.json({ ok: false, error: stored.error }, { status: 400 });
    }

    return NextResponse.json(stored);
  } catch (err) {
    console.error('POST /api/upload failed:', err);
    return NextResponse.json({ ok: false, error: 'Dosya yüklenemedi.' }, { status: 500 });
  }
}
