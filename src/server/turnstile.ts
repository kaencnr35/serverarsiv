export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true };
  }
  if (!token || !token.trim()) {
    return { ok: false, error: 'Lütfen güvenlik doğrulamasını (Turnstile) tamamlayın.' };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
      remoteip: remoteIp,
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const json = (await res.json()) as { success?: boolean };
    if (!json.success) {
      return { ok: false, error: 'Bot doğrulaması başarısız oldu. Lütfen tekrar deneyin.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Doğrulama servisine ulaşılamadı.' };
  }
}
