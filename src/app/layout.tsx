import { Suspense } from 'react';
import type { Metadata } from 'next';
import { JetBrains_Mono, Manrope, Quicksand } from 'next/font/google';
import { AddGuildModal } from '@/components/AddGuildModal';
import { AddServerModal } from '@/components/AddServerModal';
import { AuthModal } from '@/components/AuthModal';
import { EmailVerifyBanner } from '@/components/EmailVerifyBanner';
import { Footer } from '@/components/Footer';
import { GuildApplyModal } from '@/components/GuildApplyModal';
import { Navbar } from '@/components/Navbar';
import { VideoPreviewModal } from '@/components/VideoPreviewModal';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { AuthProvider } from '@/context/AuthContext';
import { GuildProvider } from '@/context/GuildContext';
import { ServerProvider } from '@/context/ServerContext';
import { ThemeProvider } from '@/context/ThemeContext';
import './globals.css';

const quicksand = Quicksand({
  variable: '--font-quicksand',
  weight: ['500', '600', '700'],
  subsets: ['latin', 'latin-ext'],
});

const manrope = Manrope({
  variable: '--font-manrope',
  weight: ['600', '700', '800'],
  subsets: ['latin', 'latin-ext'],
});

const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  weight: ['500', '700'],
  subsets: ['latin', 'latin-ext'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Metin2 PvP Sunucuları, Loncalar ve Oyun Rehberleri`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'En yeni 1-99, 1-105, 55-120, 65-250 ve 1-120 Metin2 PvP sunucularını keşfet. Lonca tanıtımları, 16×12 lonca logo aracı, canlı geri sayımlar, üyelik sistemi ve kapsamlı Metin2 rehberleri.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Metin2 PvP Sunucuları, Loncalar ve Oyun Rehberleri`,
    description:
      'Güncel Metin2 PvP açılış takvimi, mobil uyumlu sunucular, lonca tanıtım merkezi ve oyun rehberleri.',
    images: [{ url: '/logo.png', width: 512, height: 512, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | Metin2 PvP Sunucuları`,
    description:
      'Güncel Metin2 PvP sunucuları, canlı geri sayımlar, lonca alımları ve oyun rehberleri.',
    images: ['/logo.png'],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('serverarsiv-theme');var d=document.documentElement;if(t==='light'){d.classList.remove('dark');d.style.colorScheme='light';}else{d.classList.add('dark');d.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`dark ${quicksand.variable} ${manrope.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-200 selection:bg-[#d4a13a]/25 selection:text-[#9a6712] dark:selection:text-[#f4c861]"
      >
        <ThemeProvider>
          <ServerProvider>
            <AuthProvider>
              <GuildProvider>
                <Suspense
                  fallback={
                    <div className="h-[68px] border-b border-[var(--border-subtle)] bg-[var(--bg-card)]" />
                  }
                >
                  <Navbar />
                </Suspense>
                <Suspense fallback={null}>
                  <EmailVerifyBanner />
                </Suspense>
                <main className="flex-1">{children}</main>
                <Footer />
                <Suspense fallback={null}>
                  <AddServerModal />
                  <AddGuildModal />
                  <AuthModal />
                  <GuildApplyModal />
                  <VideoPreviewModal />
                </Suspense>
              </GuildProvider>
            </AuthProvider>
          </ServerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
