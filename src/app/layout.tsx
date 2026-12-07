import type { Metadata } from 'next';
import {
  IBM_Plex_Mono,
  Inter,
  Inter_Tight,
  Playfair_Display,
} from 'next/font/google';
import './globals.css';
import { SITE_CONFIG } from '@/config/site';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter-tight',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-playfair-display',
  display: 'swap',
});

const siteUrlEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const metadataBase =
  siteUrlEnv && /^https?:\/\//i.test(siteUrlEnv) ? new URL(siteUrlEnv) : undefined;

export const metadata: Metadata = {
  ...(metadataBase ? { metadataBase } : {}),
  title: SITE_CONFIG.title,
  description: SITE_CONFIG.description,
  icons: {
    icon: '/favicon.ico',
  },
  openGraph: {
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const studioStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: SITE_CONFIG.name,
  description: SITE_CONFIG.description,
  email: SITE_CONFIG.email,
  areaServed: ['Bhilai', 'Raipur', 'Chhattisgarh', 'India'],
  sameAs: [SITE_CONFIG.instagramUrl, SITE_CONFIG.youtubeUrl],
  ...(metadataBase ? { url: metadataBase.toString() } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontVars = [
    inter.variable,
    interTight.variable,
    ibmPlexMono.variable,
    playfairDisplay.variable,
  ].join(' ');

  return (
    <html lang="en" className={fontVars}>
      <head>
        <link
          rel="preconnect"
          href="https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev"
          crossOrigin="anonymous"
        />
        <script type="application/ld+json">
          {JSON.stringify(studioStructuredData).replace(/</g, '\\u003c')}
        </script>
      </head>
      <body>{children}</body>
    </html>
  );
}
