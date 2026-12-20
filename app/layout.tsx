import type { Metadata } from 'next';
import { Instrument_Serif, Spline_Sans_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import { CartProvider } from '@/components/CartProvider';
import { AccountProvider } from '@/components/AccountProvider';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const instrumentSans = localFont({
  src: './fonts/InstrumentSans-Variable.woff2',
  weight: '400 700',
  variable: '--font-instrument-sans',
  display: 'swap',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-spline-sans-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LunaAudio — Katalog Audio Presisi & E-Commerce Midtrans',
  description:
    'Perangkat dengar presisi untuk studio dan meja kerja dengan backend Next.js API dan alur pembayaran Midtrans Snap.',
  openGraph: {
    title: 'LunaAudio — Katalog Audio Presisi & E-Commerce Midtrans',
    description:
      'Perangkat dengar presisi untuk studio dan meja kerja dengan backend Next.js API dan alur pembayaran Midtrans Snap.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LunaAudio — Katalog Audio Presisi & E-Commerce Midtrans',
    description:
      'Perangkat dengar presisi untuk studio dan meja kerja dengan backend Next.js API dan alur pembayaran Midtrans Snap.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${splineSansMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen"
      >
        <AccountProvider>
          <CartProvider>{children}</CartProvider>
        </AccountProvider>
      </body>
    </html>
  );
}
