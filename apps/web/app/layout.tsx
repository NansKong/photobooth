import type { Metadata, Viewport } from 'next';
import './globals.css';
import './room.css';
import './booth-motion.css';

export const metadata: Metadata = {
  title: 'Retrobooth — Photos Together, From Anywhere',
  description:
    'Take photos together in real time even when you are miles apart. P2P WebRTC video, synchronized captures, and shared virtual photobooth strips.',
  keywords: ['photobooth', 'multiplayer photobooth', 'webrtc', 'virtual photobooth', 'realtime camera'],
  authors: [{ name: 'Retrobooth' }],
  openGraph: {
    title: 'Retrobooth — Photos Together, From Anywhere',
    description: 'A playful digital photobooth for friends across the globe with synchronized captures.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5F4EF',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Courier+Prime:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#C4E986] selection:text-black">
        {children}
      </body>
    </html>
  );
}
