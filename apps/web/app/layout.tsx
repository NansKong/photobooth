import type { Metadata, Viewport } from 'next';
import './globals.css';
import './room.css';
import './booth-motion.css';

export const metadata: Metadata = {
  title: 'Retrobooth — Photos Together, From Anywhere',
  description:
    'Take photos together in real time even when you are miles apart. P2P WebRTC video, synchronized captures, and shared virtual environments.',
  keywords: ['photobooth', 'multiplayer photobooth', 'webrtc', 'virtual photobooth', 'realtime camera'],
  authors: [{ name: 'Virtual Photobooth' }],
  openGraph: {
    title: 'Retrobooth — Photos Together, From Anywhere',
    description: 'A playful digital photobooth for friends across the globe with synchronized captures.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#20211D',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-[#E3F58C] selection:text-[#20211D]">
        {children}
      </body>
    </html>
  );
}
