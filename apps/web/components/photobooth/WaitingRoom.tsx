'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Room } from '@photobooth/shared';
import { ArrowRight, Camera, Check, Copy, Globe, QrCode, Users } from 'lucide-react';

interface WaitingRoomProps {
  room: Room;
  selfParticipantId: string;
  onEnterPhotobooth: () => void;
  onOpenQrModal: () => void;
  onOpenNetworkModal?: () => void;
  localStream: MediaStream | null;
}

export const WaitingRoom: React.FC<WaitingRoomProps> = ({
  room, selfParticipantId, onEnterPhotobooth, onOpenQrModal, onOpenNetworkModal, localStream,
}) => {
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const selfParticipant = room.participants.find((participant) => participant.id === selfParticipantId);
  const others = room.participants.filter((participant) => participant.id !== selfParticipantId);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = localStream;
  }, [localStream]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="waiting-shell min-h-[100dvh] px-4 py-6 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-[1160px]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="brand-lockup" aria-label="Retrobooth home"><span className="brand-mark"><Camera size={19} /></span><span className="brand-name">retro<span>booth.</span></span></a>
          <span className="waiting-step">01 / GATHER YOUR PEOPLE</span>
        </header>

        <div className="mt-10 grid items-start gap-6 lg:mt-14 lg:grid-cols-[1.05fr_.95fr]">
          <section>
            <div className="eyebrow"><span className="eyebrow-line" /> THE ROOM IS OPEN</div>
            <h1 className="waiting-title mt-4">Everyone looks better <em>together.</em></h1>
            <p className="mt-5 max-w-[510px] text-sm leading-relaxed text-[#706B63] sm:text-base">Invite your friends into the booth. Once they arrive, you can see each other live and capture the same moment.</p>

            <div className="invite-ticket mt-8">
              <div className="ticket-label"><span>YOUR ROOM CODE</span><span>SHARE THIS WITH FRIENDS</span></div>
              <div className="ticket-main"><strong>{room.id}</strong><div className="ticket-camera"><Camera size={25} /></div></div>
              <div className="ticket-actions">
                <button type="button" onClick={handleCopyLink} className="ticket-copy">{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? 'Link copied' : 'Copy invite link'}</button>
                <button type="button" onClick={onOpenQrModal} className="ticket-icon" aria-label="Show QR code"><QrCode size={18} /></button>
                {onOpenNetworkModal && <button type="button" onClick={onOpenNetworkModal} className="ticket-icon" aria-label="Network settings"><Globe size={18} /></button>}
              </div>
            </div>

            <button type="button" onClick={onEnterPhotobooth} className="primary-action mt-6 w-full justify-center sm:w-auto">
              {others.length === 0 ? 'Enter the booth now' : 'Enter the booth together'} <ArrowRight size={18} />
            </button>
            <p className="mt-3 text-xs text-[#827B72]">You can start alone. Friends can still join with your link.</p>
          </section>

          <aside className="waiting-aside">
            <div className="waiting-preview">
              {localStream ? <video ref={videoRef} autoPlay playsInline muted className="h-full w-full scale-x-[-1] object-cover" /> : <div className="waiting-preview-empty"><Camera size={38} /><span>Camera preview</span></div>}
              <span className="waiting-preview-label"><span className="dot-live" /> YOUR CAMERA</span>
            </div>
            <div className="px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between gap-3"><h2 className="text-sm font-extrabold">In the booth</h2><span className="presence-count"><Users size={14} /> {room.participants.length}</span></div>
              <div className="mt-4 space-y-2">
                {room.participants.map((participant) => (
                  <div key={participant.id} className="presence-row">
                    <span className="presence-avatar">{participant.name.charAt(0).toUpperCase()}</span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{participant.name}{participant.id === selfParticipantId ? ' (you)' : ''}</span>
                    <span className="presence-live"><span /> HERE</span>
                  </div>
                ))}
              </div>
              {others.length === 0 && <div className="waiting-note mt-4">Waiting for friends? Send the link above, or head in and get ready to pose.</div>}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
