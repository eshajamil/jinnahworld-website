import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JinnahWorld — Jinnah: The Untold Legacy',
  description:
    'Everything about Quaid-e-Azam Muhammad Ali Jinnah in one place: complete biography, timeline of the Pakistan Movement, famous speeches and quotes with sources, his vision, photo gallery, student quiz, pledge card and verified sources.',
  keywords: ['Quaid-e-Azam', 'Muhammad Ali Jinnah', 'Pakistan Movement', 'Build for Quaid', 'Coding Hawks', 'MNSUAM'],
  authors: [{ name: 'Esha Jamil' }],
  creator: 'Esha Jamil',
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'JinnahWorld — Jinnah: The Untold Legacy',
    description: 'Biography, timeline, sourced speeches and quotes, vision, gallery, quiz and student pledge — every fact verified.',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'JinnahWorld', description: 'Everything about the Father of the Nation in one place.' },
};

export const viewport: Viewport = { themeColor: '#06301f', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#06301f" />
        <link rel="icon" href="/assets/jinnah-portrait.jpg" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
