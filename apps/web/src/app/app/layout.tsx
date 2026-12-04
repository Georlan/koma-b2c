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

// Apply the saved theme before the consumer shell paints, including its wordmark.
const THEME_FIRST_PAINT = `(() => {
  let preference;
  try { preference = localStorage.getItem('koma-theme-pref'); } catch {}
  document.documentElement.dataset.komaTheme = preference === 'light' || preference === 'dark'
    ? preference : matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
})()`;

export default function ConsumerLayout({ children }: { children: React.ReactNode }) {
  return <div className="komi-shell">
    <script dangerouslySetInnerHTML={{ __html: THEME_FIRST_PAINT }} />
    {children}
  </div>;
}
