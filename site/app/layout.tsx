import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Semi_Condensed } from 'next/font/google';
import './globals.css';
import './looks.css';

const text = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-text', display: 'swap' });
const title = Barlow_Semi_Condensed({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-title', display: 'swap' });

const site = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
const description = 'A 3D ocean you can explore in your browser. The waves, the clouds and the animals are all computed as you watch.';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: 'Undersea',
  description,
  openGraph: { title: 'Undersea', description, type: 'website', images: [{ url: '/img/share.jpg', width: 1200, height: 630, alt: 'A submarine at the waterline, half the picture above the sea and half below' }] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#06343c', colorScheme: 'dark' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${title.variable}`}>
      <body>{children}</body>
    </html>
  );
}
