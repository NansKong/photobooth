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
  themeColor: '#F4E9D8',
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
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,SOFT,WONK,wght@0,9..144,0..100,0..1,700..900;1,9..144,100,1,800&family=DM+Sans:wght@400;500;700&family=IBM+Plex+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Courier+Prime:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#FF7546] selection:text-[#251B16]">
        {children}
      </body>
    </html>
  );
}
