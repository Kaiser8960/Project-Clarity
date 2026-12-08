import type { Metadata, Viewport } from 'next';
import './globals.css';
import PwaRegistrar from '@/components/providers/PwaRegistrar';

export const metadata: Metadata = {
  title: 'Clarity — Smart Contract Risk Highlighter',
  description:
    'Upload legal contracts, detect risky clauses with AI, link supporting documents, and visualize relationships on a knowledge graph.',
  applicationName: 'Clarity',
  appleWebApp: {
    capable: true,
    title: 'Clarity',
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: '/icons/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/icons/icon-32.png',
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#141414',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <PwaRegistrar />
        {children}
      </body>
    </html>
  );
}
