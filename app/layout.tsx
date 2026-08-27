import './globals.css';
import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Blue Springs Tours | Kenya Safaris, Treks & Coastal Escapes',
    template: '%s | Blue Springs Tours',
  },
  description:
    'Small-group guided expeditions across Kenya — Maasai Mara safaris, Mount Kenya treks, and Swahili coast escapes. Transparent pricing, local guides, instant digital passes.',
  keywords: [
    'Kenya safari',
    'Maasai Mara',
    'Mount Kenya trek',
    'Diani Beach',
    'Lamu',
    'guided tours Kenya',
    'Blue Springs Tours',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_KE',
    siteName: 'Blue Springs Tours',
    title: 'Blue Springs Tours | Kenya Safaris, Treks & Coastal Escapes',
    description:
      'Discover Kenya with local guides. Small groups, clear pricing, unforgettable expeditions.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blue Springs Tours',
    description: 'Guided safaris, mountain treks & coastal escapes across Kenya.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/icon-180.png', sizes: '180x180', type: 'image/png' }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
