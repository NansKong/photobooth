'use client';

import VintageCamera from './VintageCamera';
import './homepage.css';
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Camera, ChevronDown, ScanFace, Images, Link2, X } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { SocketEvents } from '@photobooth/shared';

export default function LandingPage() {
  const router = useRouter();
  const { socket, isConnected, isStandalone } = useSocket();
  const [isCreating, setIsCreating] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const joinDialog = useRef<HTMLDialogElement>(null);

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
      <div className="studio-camera"><VintageCamera /></div>

      <header className="studio-nav">
        <a href="/" aria-label="Retrobooth home"><Camera size={25} />retrobooth<span>.</span></a>
        <button onClick={() => joinDialog.current?.showModal()}>Join a room <ArrowRight size={16} /></button>
      </header>
      <main>
        <section className="studio-intro">
          <div className="studio-copy">
            <span className="studio-label"><i /> Online photobooth</span>
            <h1>Same moment.<br /><em>Different places.</em></h1>
            <p>Share a link and pose together from anywhere. One countdown, one photo strip, no sign-up.</p>
            <div className="studio-actions">
              <button className="open-studio" onClick={handleCreateRoom} disabled={isCreating}>
                <Camera size={19} /> {isCreating ? 'Opening booth…' : 'Open a photobooth'}
              </button>
              <button onClick={() => joinDialog.current?.showModal()}>Join with a code <ArrowRight size={17} /></button>
            </div>
          </div>
          <a href="#how-it-works">How it works <ChevronDown size={16} /></a>
        </section>
        <section id="how-it-works" className="studio-guide">
          <h2>From a link to a <em>photo strip.</em></h2>
          <ol>
            <li><Link2 aria-hidden /><h3>Invite your people</h3><p>Open a booth and send your friends the link. No account needed.</p></li>
            <li><ScanFace aria-hidden /><h3>Pose together</h3><p>See each other live, plan a pose in chat and follow the same countdown.</p></li>
            <li><Images aria-hidden /><h3>Keep the moment</h3><p>Choose a frame, add stickers and filters, then save your strip or GIF.</p></li>
          </ol>
          <button className="open-studio" onClick={handleCreateRoom} disabled={isCreating}>Open a photobooth <ArrowRight size={18} /></button>
        </section>
      </main>
      <footer>&copy; {new Date().getFullYear()} Retrobooth</footer>

      <dialog ref={joinDialog} className="join-dialog" aria-labelledby="join-title"
        onClick={(event) => { if (event.target === event.currentTarget) joinDialog.current?.close(); }}>
        <div className="studio-form">
          <div className="flex items-center justify-between gap-4">
            <h2 id="join-title">Join a room</h2>
            <button type="button" onClick={() => joinDialog.current?.close()} className="dialog-close" aria-label="Close"><X size={18} /></button>
          </div>
          <p>Enter the code your friend shared with you.</p>
          <form onSubmit={handleJoinWithCode}>
            <label htmlFor="join-code" className="studio-label">Room code</label>
            <input id="join-code" type="text" value={joinCode} onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              placeholder="AB12CD" maxLength={8} autoFocus autoComplete="off" required className="join-input" />
            <button type="submit" disabled={!joinCode.trim()} className="open-studio">Enter the room <ArrowRight size={17} /></button>
          </form>
        </div>
      </dialog>
    </div>
  );
}
