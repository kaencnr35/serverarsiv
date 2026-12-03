'use client';

import { FormEvent, useState } from 'react';
import { Send, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGuilds } from '@/context/GuildContext';
import { useServers } from '@/context/ServerContext';
import { GuildItem } from '@/types/server';
import { EntityLogo } from './EntityLogo';
import { DiscordIcon } from './SocialIcons';

function GuildApplyForm({
  guild,
  initialDiscord,
  onClose,
}: {
  guild: GuildItem;
  initialDiscord: string;
  onClose: () => void;
}) {
  const { applyToGuild } = useAuth();
  const { showToast } = useServers();

  const [discordTag, setDiscordTag] = useState(initialDiscord);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    try {
      const res = await applyToGuild(guild.id, { discordTag, note });
      if (!res.ok) {
        setError(res.error ?? 'Başvuru iletilemedi.');
        return;
      }
      onClose();
      showToast(`"${guild.name}" loncasına iletişim bilgilerinizle başvuru iletildi!`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <p className="rounded-xl border border-[#d4a13a]/35 bg-[#d4a13a]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[#4a4c54] dark:border-[#f4c861]/30 dark:bg-[#d4a13a]/12 dark:text-zinc-300">
        Başvurunuzla birlikte <strong>Discord</strong> adresiniz lonca liderine ({guild.leader}) iletilir ve profilinize kaydedilir.
      </p>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5">
        <div>
          <label
            htmlFor="apply-discord"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#23252b] dark:text-zinc-200"
          >
            <DiscordIcon className="h-3.5 w-3.5 text-[#5865F2]" />
            <span>Discord Adresiniz</span>
          </label>
          <input
            id="apply-discord"
            type="text"
            maxLength={48}
            value={discordTag}
            onChange={(e) => setDiscordTag(e.target.value)}
            placeholder="kullaniciadi"
            className="h-10 w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-3.5 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="apply-note"
          className="mb-1.5 block text-xs font-bold text-[#23252b] dark:text-zinc-200"
        >
          Loncaya Kısa Not (Opsiyonel)
        </label>
        <textarea
          id="apply-note"
          rows={3}
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Örn: Zihinsel Savaşçı / Şaman oynuyorum, akşam 20:00–00:00 arası aktifim."
          className="w-full rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] p-3 text-sm text-[#16181d] focus:border-[#d4a13a] focus:bg-white focus:outline-none dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-100 dark:focus:bg-[#121316]"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-[#ece8df] pt-4 dark:border-[#2f323b]">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-xl border border-[#d8d1c2] bg-[#f6f4ef] px-4 py-2.5 text-xs font-bold text-[#23252b] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-200"
        >
          İptal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f4c861] via-[#d4a13a] to-[#c4871e] px-5 py-2.5 text-xs font-extrabold text-[#141518] shadow-[0_4px_16px_rgba(212,161,58,0.3)] hover:brightness-105 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          <span>{isSubmitting ? 'Gönderiliyor...' : 'Başvuruyu Gönder'}</span>
        </button>
      </div>
    </form>
  );
}

export function GuildApplyModal() {
  const { applyingGuild, closeApplyModal } = useGuilds();
  const { user } = useAuth();

  if (!applyingGuild) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guild-apply-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#dfd9cc] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] dark:border-[#2f323b] dark:bg-[#1f2127]">
        <div className="sa-forge-gradient pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl" />

        <div className="flex items-start justify-between gap-4 border-b border-[#ece8df] pb-4 dark:border-[#2f323b]">
          <div className="flex items-center gap-3">
            <EntityLogo
              logoUrl={applyingGuild.logoUrl}
              name={applyingGuild.name}
              kind="guild"
              size="sm"
            />
            <div>
              <h2
                id="guild-apply-title"
                className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#16181d] sm:text-2xl dark:text-white"
              >
                {applyingGuild.name} Başvurusu
              </h2>
              <p className="text-xs font-medium text-[#5c5e68] dark:text-[#9c9ea8]">
                Hedef: {applyingGuild.targetServer} • {applyingGuild.kingdom}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeApplyModal}
            aria-label="Kapat"
            className="cursor-pointer rounded-lg border border-[#d8d1c2] bg-[#f6f4ef] p-1.5 text-[#5c5e68] hover:text-[#16181d] dark:border-[#343742] dark:bg-[#15161b] dark:text-zinc-400 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <GuildApplyForm
          key={`${applyingGuild.id}-${user?.id ?? 'guest'}`}
          guild={applyingGuild}
          initialDiscord={user?.discordTag ?? ''}
          onClose={closeApplyModal}
        />
      </div>
    </div>
  );
}
