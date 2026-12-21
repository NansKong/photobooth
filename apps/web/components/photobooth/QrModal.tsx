'use client';

import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { X, Smartphone, Copy, Check } from 'lucide-react';

interface QrModalProps {
  roomId: string;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({ roomId, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  const roomUrl = typeof window !== 'undefined' ? window.location.href : '';

  useEffect(() => {
    if (canvasRef.current && roomUrl) {
      QRCode.toCanvas(canvasRef.current, roomUrl, {
        width: 240,
        margin: 2,
        color: {
          dark: '#080c14',
          light: '#ffffff',
        },
      }).catch((e) => console.error('QR code generation error:', e));
    }
  }, [roomUrl]);

  const handleCopy = () => {
    if (roomUrl) {
      navigator.clipboard.writeText(roomUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#20211D]/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-sm bg-[#F8F6ED] border-3 border-[#20211D] rounded-3xl p-6 shadow-retro flex flex-col items-center text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#20211D]/70 hover:text-[#20211D] p-1.5 rounded-lg border border-[#20211D]/20 hover:border-[#20211D] bg-white/50 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#34382C]/20 border-2 border-[#20211D] flex items-center justify-center text-[#34382C] mb-2 shadow-retro-sm">
          <Smartphone className="w-6 h-6" />
        </div>

        <h3 className="font-retro font-bold text-xl text-[#20211D] tracking-wide">
          JOIN ON MOBILE
        </h3>
        <p className="text-[#20211D]/70 text-xs font-mono mt-1 mb-4">
          Scan with your camera to enter Studio #{roomId}
        </p>

        <div className="p-3.5 bg-white rounded-2xl border-2 border-[#20211D] shadow-retro-sm">
          <canvas ref={canvasRef} className="block rounded-lg" />
        </div>

        <button
          onClick={handleCopy}
          className="retro-btn-terracotta mt-5 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border-2 border-[#20211D] text-xs font-bold font-mono shadow-retro-sm transition"
        >
          {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-white" />}
          <span>{copied ? 'COPIED LINK!' : 'COPY STUDIO LINK'}</span>
        </button>
      </div>
    </div>
  );
};
