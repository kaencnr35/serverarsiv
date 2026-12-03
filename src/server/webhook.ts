export async function notifyDiscordWebhook(payload: {
  title: string;
  description: string;
  color?: number;
  fields?: { name: string; value: string; inline?: boolean }[];
}): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'ServerArşiv Bildirim',
        embeds: [
          {
            title: payload.title,
            description: payload.description,
            color: payload.color ?? 0xf4c861,
            fields: payload.fields ?? [],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
  } catch {
    // Bildirim hatası kullanıcı akışını kesmemelidir.
  }
}
