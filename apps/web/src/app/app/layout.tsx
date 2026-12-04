import type { Metadata } from 'next';
import './komi-brand.css';

export const metadata: Metadata = {
  title: 'KÔMI | Restaurantes e sabores da sua cidade',
  description: 'Descubra restaurantes, salve seus favoritos e peça na sua cidade.',
  applicationName: 'KÔMI',
  icons: {
    icon: [
      { url: '/brand/komi/komi-icon-light.png', type: 'image/png', media: '(prefers-color-scheme: light)' },
      { url: '/brand/komi/komi-icon-dark.png', type: 'image/png', media: '(prefers-color-scheme: dark)' },
    ],
    apple: '/brand/komi/komi-icon-light.png',
  },
};

export default function ConsumerLayout({ children }: { children: React.ReactNode }) { return <div className="komi-shell">{children}</div>; }
