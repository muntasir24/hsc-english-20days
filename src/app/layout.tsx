import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const bangla = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bangla',
});

export const metadata: Metadata = {
  title: 'HSC English 20-Day Sprint | 1st & 2nd Paper (2026)',
  description:
    'Mobile-first 20-day HSC English 1st & 2nd Paper study routine, 45m guided study room, and 20m unlockable daily exam system (Dec 13 – Jan 1).',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FAFBF8',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={`${jakarta.variable} ${bangla.variable}`}>
      <body className="min-h-screen bg-paper text-ink font-sans antialiased selection:bg-brand-soft selection:text-ink">
        {children}
      </body>
    </html>
  );
}
