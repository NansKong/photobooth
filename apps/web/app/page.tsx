'use client';

import VintageCamera from './VintageCamera';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Camera, ChevronDown, X } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { SocketEvents } from '@photobooth/shared';

export default function LandingPage() {
  const router = useRouter();
  const { socket, isConnected, isStandalone } = useSocket();
  const [isCreating, setIsCreating] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [isJoinOpen, setIsJoinOpen] = useState(false);

  const handleCreateRoom = () => {
    if (isCreating) return;
    setIsCreating(true);
    const chosenName = localStorage.getItem('photobooth_username')?.trim() || ('Guest ' + Math.floor(100 + Math.random() * 900));
    localStorage.setItem('photobooth_username', chosenName);
    const enterFallback = () => {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      sessionStorage.setItem('photobooth_pid_' + code, 'local-host');
      router.push('/room/' + code);
    };
    if (isStandalone || !socket || !isConnected) {
      enterFallback();
      return;
    }
    socket.emit(SocketEvents.ROOM_CREATE, { name: chosenName }, (res: any) => {
      if (res?.success && res.room) {
        sessionStorage.setItem('photobooth_pid_' + res.room.id, res.participant.id);
        router.push('/room/' + res.room.id);
      } else {
        enterFallback();
      }
    });
  };

  const handleJoinWithCode = (event: React.FormEvent) => {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code) router.push('/room/' + code);
  };

  return (

    <div className="studio">
      <VintageCamera />
      <header className="studio-nav">
        <a href="/" aria-label="Retrobooth home"><Camera size={25} />retrobooth<span>.</span></a>
        <button onClick={() => setIsJoinOpen(true)}>Join a room <ArrowRight size={16} /></button>
      </header>
      <main>
        <section className="studio-intro">
          <div className="studio-copy">
            <h1>Same moment.<br /><em>Different places.</em></h1>
            <p>Take photobooth pictures together, wherever you are.</p>
            <div className="studio-actions">
              <button className="open-studio" onClick={handleCreateRoom} disabled={isCreating}>
                <Camera size={19} /> {isCreating ? 'Opening booth...' : 'Open a photobooth'}
              </button>
              <button onClick={() => setIsJoinOpen(true)}>Join with a code <ArrowRight size={17} /></button>
            </div>
          </div>
          <a href="#how-it-works">How it works <ChevronDown size={16} /></a>
        </section>
        <section id="how-it-works" className="studio-guide">
          <h2>From a link to a <em>photo strip.</em></h2>
          <ol>
            <li><h3>Invite your people</h3><p>Open a booth and send your friends the link. No account needed.</p></li>
            <li><h3>Pose together</h3><p>See each other live, plan a pose in chat and follow the same countdown.</p></li>
            <li><h3>Keep the moment</h3><p>Choose a frame, add stickers and filters, then save your strip or GIF.</p></li>
          </ol>
          <button className="open-studio" onClick={handleCreateRoom} disabled={isCreating}>Open a photobooth <ArrowRight size={18} /></button>
        </section>
      </main>
      <footer>&copy; {new Date().getFullYear()} Retrobooth</footer>

      {isJoinOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D211F]/70 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsJoinOpen(false); }}>
          <div className="join-dialog w-full max-w-[430px]" role="dialog" aria-modal="true" aria-labelledby="join-title">
            <div className="flex items-start justify-between gap-4">
              <div><div className="eyebrow"><span className="eyebrow-line" /> YOUR FRIENDS ARE WAITING</div><h2 id="join-title" className="mt-3 font-serif text-3xl">Join their booth.</h2></div>
              <button type="button" onClick={() => setIsJoinOpen(false)} className="dialog-close" aria-label="Close"><X size={18} /></button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#6B675F]">Enter the room code your friend shared with you.</p>
            <form onSubmit={handleJoinWithCode} className="mt-6">
              <label htmlFor="join-code" className="form-label">ROOM CODE</label>
              <input id="join-code" type="text" value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase())} placeholder="E.G. AB12CD" maxLength={8} autoFocus required className="join-input" />
              <button type="submit" disabled={!joinCode.trim()} className="primary-action mt-4 w-full justify-center">Enter the room <ArrowRight size={17} /></button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
