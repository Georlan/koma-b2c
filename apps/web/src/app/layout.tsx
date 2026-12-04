import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import { SiteHeader } from '@/components/SiteHeader';
import { ThemeSync } from '@/components/ThemeSync';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--koma-font-body' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--koma-font-display' });

export const metadata: Metadata = {
  title: 'KÔMA Local — Descoberta gastronômica e pedidos na sua cidade',
  description: 'Marketplace gastronômico regional, comunidade e KÔMA Clube.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <ThemeSync />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
