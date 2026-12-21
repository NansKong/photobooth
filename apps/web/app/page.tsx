'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Camera, Check, Film, Globe2, Heart, Users, X } from 'lucide-react';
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
    <div className="landing-shell min-h-screen text-[#24231F]">
      <header className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
        <a href="/" className="brand-lockup" aria-label="Retrobooth home">
          <span className="brand-mark"><Camera size={19} strokeWidth={2.2} /></span>
          <span className="brand-name">retro<span>booth.</span></span>
        </a>
        <div className="flex items-center gap-2 sm:gap-5">
          <span className="hidden items-center gap-2 text-xs font-medium text-[#5D5A54] sm:inline-flex">
            <span className={'h-2 w-2 rounded-full ' + (isConnected || isStandalone ? 'bg-[#5F806D]' : 'bg-[#B8955E]')} />
            {isConnected || isStandalone ? 'Booth is ready' : 'Connecting'}
          </span>
          <button type="button" onClick={() => setIsJoinOpen(true)} className="landing-nav-action">
            Join a room <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1320px] px-5 pb-16 pt-8 sm:px-8 lg:px-12 lg:pb-24 lg:pt-16">
        <section className="grid items-center gap-12 lg:grid-cols-[0.96fr_1.04fr] lg:gap-10">
          <div className="max-w-[620px]">
            <div className="eyebrow"><span className="eyebrow-line" /> A PHOTOBOOTH FOR EVERYWHERE</div>
            <h1 className="landing-headline mt-7">Same moment.<br /><em>Different places.</em></h1>
            <p className="mt-7 max-w-[510px] text-base leading-[1.75] text-[#5D5A54] sm:text-lg">
              Step into one shared booth with your favorite people. Pose together live, snap in sync, then make the strip yours.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button type="button" onClick={handleCreateRoom} disabled={isCreating} className="primary-action">
                <Camera size={19} strokeWidth={2} />
                {isCreating ? 'Opening your booth...' : 'Open a photobooth'}
                {!isCreating && <ArrowRight size={18} />}
              </button>
              <button type="button" onClick={() => setIsJoinOpen(true)} className="secondary-action">
                Have a code? Join friends
              </button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#6C6961]">
              <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#537366]" /> No account needed</span>
              <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#537366]" /> Photos stay in your browser</span>
            </div>
          </div>

          <div className="hero-art" aria-label="Animated camera and photo strip illustration">
            <div className="hero-art-orbit hero-art-orbit-one" />
            <div className="hero-art-orbit hero-art-orbit-two" />
            <span className="hero-art-note hero-art-note-top">ONE ROOM · ANYWHERE</span>
            <div className="hero-photostrip">
              <div className="strip-topline"><span>RETROBOOTH</span><span>● LIVE MOMENT</span></div>
              <div className="hero-photo hero-photo-one"><div className="portrait portrait-left"><i /><b /></div><div className="portrait portrait-right"><i /><b /></div></div>
              <div className="hero-photo hero-photo-two"><div className="portrait portrait-right portrait-shift"><i /><b /></div><div className="portrait portrait-left portrait-shift"><i /><b /></div></div>
              <div className="hero-photo hero-photo-three"><div className="portrait portrait-left portrait-close"><i /><b /></div><div className="portrait portrait-right portrait-close"><i /><b /></div></div>
              <div className="strip-signature">Made together, kept forever. <Heart size={16} fill="currentColor" /></div>
            </div>
            <div className="hero-camera" aria-hidden="true">
              <div className="camera-flash" />
              <div className="camera-top" />
              <div className="camera-body"><div className="camera-viewfinder" /><div className="camera-lens"><span /></div><div className="camera-dot" /></div>
              <div className="camera-shadow" />
            </div>
            <div className="hero-art-note hero-art-note-bottom"><span className="dot-live" /> TWO CAMERAS. ONE MEMORY.</div>
          </div>
        </section>

        <section className="landing-steps mt-20 lg:mt-28" aria-labelledby="how-it-works">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><div className="eyebrow"><span className="eyebrow-line" /> THE GOOD PART</div><h2 id="how-it-works" className="section-headline mt-3">A little booth, a lot of memories.</h2></div>
            <p className="max-w-[300px] text-sm leading-relaxed text-[#77736B]">Everything happens together, even when everyone joins from somewhere else.</p>
          </div>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <article className="step-card"><span className="step-number">01 / INVITE</span><div className="step-icon"><Users size={25} /></div><h3>Bring your people in</h3><p>Open a room and share one simple link. Your friends can join from their own devices.</p></article>
            <article className="step-card"><span className="step-number">02 / POSE</span><div className="step-icon"><Globe2 size={25} /></div><h3>Snap at the same time</h3><p>See each other live, plan the next pose in chat, and let the shared shutter do its thing.</p></article>
            <article className="step-card"><span className="step-number">03 / KEEP</span><div className="step-icon"><Film size={25} /></div><h3>Make it yours</h3><p>Pick a frame, add stickers and filters, then download your strip or looping GIF.</p></article>
          </div>
        </section>

        <section className="closing-banner mt-10 flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center sm:p-10">
          <div><div className="eyebrow text-[#D6C6AF]"><span className="eyebrow-line bg-[#D6C6AF]" /> READY WHEN YOU ARE</div><h2 className="mt-3 font-serif text-3xl leading-tight text-[#FAF7F0] sm:text-4xl">Your next favorite photo starts here.</h2></div>
          <button type="button" onClick={handleCreateRoom} disabled={isCreating} className="closing-action">Open the booth <ArrowRight size={17} /></button>
        </section>
      </main>

      <footer className="relative z-10 mx-auto flex max-w-[1320px] flex-col justify-between gap-2 border-t border-[#DAD2C5] px-5 py-6 text-xs text-[#77736B] sm:flex-row sm:px-8 lg:px-12">
        <span>© {new Date().getFullYear()} Retrobooth</span><span>For the people you wish were in the same room.</span>
      </footer>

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

