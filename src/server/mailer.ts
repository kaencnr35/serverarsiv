import { SITE_NAME } from '@/config/site';

interface SendMailArgs {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendMailResult {
  ok: boolean;
  /** true: sağlayıcı yapılandırılmadığı için mail konsola yazıldı (geliştirme modu). */
  dev?: boolean;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Bağlantı üretirken kullanılacak site kökü. */
export function getBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return new URL(request.url).origin;
}

/**
 * Resend HTTP API ile mail gönderir. RESEND_API_KEY veya MAIL_FROM tanımlı değilse
 * (yerel geliştirme) mail içeriği sunucu konsoluna yazılır ve işlem başarılı sayılır.
 */
export async function sendMail(args: SendMailArgs): Promise<SendMailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim();

  if (!apiKey || !from) {
    console.info(`\n[mail:dev] Alıcı: ${args.to}\n[mail:dev] Konu: ${args.subject}\n${args.text}\n`);
    return { ok: true, dev: true };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [args.to],
        subject: args.subject,
        html: args.html,
        text: args.text,
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('Resend mail gönderimi başarısız:', res.status, detail.slice(0, 300));
      return { ok: false, error: 'E-posta gönderilemedi. Lütfen daha sonra tekrar deneyin.' };
    }
    return { ok: true };
  } catch (err) {
    console.error('Resend bağlantı hatası:', err);
    return { ok: false, error: 'E-posta servisine ulaşılamadı.' };
  }
}

function wrapHtml(title: string, bodyHtml: string, buttonLabel: string, link: string): string {
  return `<!doctype html><html lang="tr"><body style="margin:0;background:#141519;padding:24px;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="520" cellspacing="0" cellpadding="0" style="max-width:520px;background:#1f2127;border:1px solid #2f323b;border-radius:14px;overflow:hidden;">
<tr><td style="height:4px;background:linear-gradient(90deg,#f4c861,#d4a13a,#e5481d);"></td></tr>
<tr><td style="padding:28px;color:#e4e4e7;">
<div style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:6px;">${escapeHtml(SITE_NAME)}</div>
<h1 style="font-size:18px;color:#f4c861;margin:0 0 14px;">${escapeHtml(title)}</h1>
<div style="font-size:14px;line-height:1.6;color:#d4d4d8;">${bodyHtml}</div>
<p style="margin:24px 0;"><a href="${escapeHtml(link)}" style="background:#d4a13a;color:#141518;text-decoration:none;font-weight:800;padding:12px 22px;border-radius:10px;display:inline-block;">${escapeHtml(buttonLabel)}</a></p>
<p style="font-size:12px;color:#9c9ea8;line-height:1.5;">Buton çalışmazsa şu bağlantıyı tarayıcınıza yapıştırın:<br><span style="word-break:break-all;color:#c7d0ff;">${escapeHtml(link)}</span></p>
</td></tr></table></td></tr></table></body></html>`;
}

export function buildVerifyEmail(username: string, link: string): SendMailArgs & { to: '' } {
  return {
    to: '',
    subject: `${SITE_NAME} e-posta adresinizi onaylayın`,
    html: wrapHtml(
      'E-posta adresinizi onaylayın',
      `Merhaba <strong>${escapeHtml(username)}</strong>,<br>Hesabınızı etkinleştirmek için aşağıdaki butona tıklayın. Bağlantı 24 saat geçerlidir. Bu kaydı siz yapmadıysanız bu maili yok sayabilirsiniz.`,
      'E-postamı Onayla',
      link
    ),
    text: `Merhaba ${username},\n\n${SITE_NAME} hesabınızı etkinleştirmek için bu bağlantıya tıklayın (24 saat geçerli):\n${link}\n\nBu kaydı siz yapmadıysanız bu maili yok sayın.`,
  };
}

export function buildResetEmail(username: string, link: string): SendMailArgs & { to: '' } {
  return {
    to: '',
    subject: `${SITE_NAME} şifre sıfırlama bağlantısı`,
    html: wrapHtml(
      'Şifrenizi sıfırlayın',
      `Merhaba <strong>${escapeHtml(username)}</strong>,<br>Şifre sıfırlama isteği aldık. Yeni şifrenizi belirlemek için aşağıdaki butona tıklayın. Bağlantı 1 saat geçerlidir. İsteği siz yapmadıysanız bu maili yok sayın, şifreniz değişmez.`,
      'Yeni Şifre Belirle',
      link
    ),
    text: `Merhaba ${username},\n\nŞifrenizi sıfırlamak için bu bağlantıya tıklayın (1 saat geçerli):\n${link}\n\nİsteği siz yapmadıysanız bu maili yok sayın.`,
  };
}
