import type { Metadata } from 'next';
import { AdvertiseClient } from '@/components/AdvertiseClient';
import { SITE_NAME, SITE_URL } from '@/config/site';

export const metadata: Metadata = {
  title: 'Reklam & Sponsorluk Alanları',
  description:
    'ServerArşiv 1280×420 üst manşet, 1400×200 VIP altı banner, 230×950 sağ/sol sabit kule reklam alanları, anlık müsaitlik durumu ve VIP sunucu paketleri.',
  alternates: { canonical: '/reklam' },
  openGraph: {
    title: `Reklam & Sponsorluk Alanları | ${SITE_NAME}`,
    description:
      'Metin2 PvP sunucuları için yüksek dönüşümlü VIP vitrin ve banner reklam alanları.',
    url: `${SITE_URL}/reklam`,
  },
};

export default function AdvertisePage() {
  return <AdvertiseClient />;
}
