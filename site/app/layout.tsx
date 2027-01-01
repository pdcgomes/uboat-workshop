import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';

const font = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font', display: 'swap' });

const site = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
const description = 'A simulated ocean, rendered in real time in your browser. Swim around a coral reef or take a submarine out to sea.';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: 'Undersea',
  description,
  openGraph: { title: 'Undersea', description, type: 'website', images: [{ url: '/img/share.jpg', width: 1200, height: 630, alt: 'A submarine at the waterline, half the picture above the sea and half below' }] },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#04101c' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
