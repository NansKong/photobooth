'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Camera,
  ChevronRight,
  Download,
  Film,
  Images,
  MessageSquare,
  Sparkles,
  Timer,
  Users,
  Video,
  X,
  Check,
  Menu,
} from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { SocketEvents } from '@photobooth/shared';
import VintageCamera from './VintageCamera';
import './homepage.css';

type ProcessStep = {
  id: string;
  num: string;
  label: string;
  title: string;
  description: string;
  meta: string;
  image: string;
  alt: string;
  toneClass: string;
};

type ModeItem = {
  id: string;
  category: 'Color' | 'Monochrome' | 'Flash';
  title: string;
  stock: string;
  image: string;
  alt: string;
  description: string;
};

const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'invite',
    num: '01',
    label: 'INVITE',
    title: 'Send a link across miles',
    description:
      'Open a private room in one click and drop the six-character code to your partner or friends — no matter what city or time zone they are in.',
    meta: 'FRAME 01 / 04 · LONG DISTANCE',
    image: '/images/user-invite-cats.jpg',
    alt: 'Group of cats gathering together for a wide-angle retro squad selfie',
    toneClass: 'rb-process-tone-1',
  },
  {
    id: 'pose',
    num: '02',
    label: 'POSE',
    title: 'Show up together, live',
    description:
      'See each other side-by-side over low-latency WebRTC video, coordinate props in room chat, and pick your film tone whenever you miss each other.',
    meta: 'FRAME 02 / 04 · P2P VIDEO',
    image: '/images/user-pose-cats.jpg',
    alt: 'Two cats posing playfully side by side for a photobooth shot',
    toneClass: 'rb-process-tone-2',
  },
  {
    id: 'snap',
    num: '03',
    label: 'SNAP',
    title: 'Follow one synced timer',
    description:
      'Hit shutter once and both screens count down 3-2-1 together. Four crisp exposures fire on cue so you capture the exact same moment from different places.',
    meta: 'FRAME 03 / 04 · SYNCED SHUTTER',
    image: '/images/user-snap-cats.jpg',
    alt: 'Two cats in frog and shark hats making silly faces right as the shutter snaps',
    toneClass: 'rb-process-tone-3',
  },
  {
    id: 'print',
    num: '04',
    label: 'PRINT',
    title: 'Decorate and keep your strip',
    description:
      'Stamp stickers, switch classic or grid layouts, dial in grain, and export a high-resolution PNG strip or animated GIF loop.',
    meta: 'FRAME 04 / 04 · INSTANT EXPORT',
    image: '/images/user-print-crew.jpg',
    alt: 'Group of stylish 90s cats posing together by a sticker-covered pole with a boombox',
    toneClass: 'rb-process-tone-4',
  },
];

const MODE_FILTERS = ['All', 'Color', 'Monochrome', 'Flash'] as const;
type ModeFilter = (typeof MODE_FILTERS)[number];

const MODES: ModeItem[] = [
  {
    id: 'portra',
    category: 'Color',
    title: 'Kodak Warm',
    stock: 'PORTRA 400 · 4-CUT',
    image: '/images/user-kodak-kitten.jpg',
    alt: 'Four-panel warm analog portrait strip of an orange kitten posing',
    description: 'Sunlit skin tones, creamy highlights, and subtle shadow warmth.',
  },
  {
    id: 'mono',
    category: 'Monochrome',
    title: 'Silver Mono',
    stock: 'TRI-X 400 · CLASSIC',
    image: '/images/user-print-mono.jpg',
    alt: 'Printed monochrome black and white photobooth ticket strip',
    description: 'Rich graphite shadows and crisp editorial contrast with fine grain.',
  },
  {
    id: 'flash',
    category: 'Flash',
    title: '90s Disposable',
    stock: 'FLASH 800 · LATE NIGHT',
    image: '/images/user-flash-monkeys.jpg',
    alt: 'Candid black and white selfie of two monkeys winking and looking shocked',
    description: 'Punchy direct flash and warm nostalgic grain for late-night catch-ups.',
  },
];

const FEATURES = [
  {
    icon: Timer,
    title: 'Synced Countdown',
    description: 'A single 3-2-1 shutter timer keeps every friend aligned across time zones.',
    span: 'narrow',
  },
  {
    icon: Video,
    title: 'Live WebRTC Video',
    description: 'Direct peer-to-peer camera feeds built right into the browser with zero installs.',
    span: 'narrow',
  },
  {
    icon: Sparkles,
    title: 'Stickers & Filters',
    description: 'Layer analog film stocks, date stamps, and draggable stickers together.',
    span: 'narrow',
  },
  {
    icon: MessageSquare,
    title: 'Built-in Room Chat',
    description: 'Call out the next pose, swap captions, and react to every exposure without leaving the booth.',
    span: 'wide',
  },
  {
    icon: Download,
    title: 'Strip & GIF Export',
    description: 'Download crisp print-ready photo strips or playful animated GIF loops in a single click.',
    span: 'wide',
  },
] as const;

const CLOSING_STATS = [
  { value: 'Anytime', label: 'Across time zones' },
  { value: '4 Frames', label: 'Synced per strip' },
  { value: 'P2P Live', label: 'Direct WebRTC video' },
  { value: 'Free', label: 'No sign-up required' },
];

export default function LandingPage() {
  const router = useRouter();
  const { socket, isConnected, isStandalone } = useSocket();
  const [isCreating, setIsCreating] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [footerCode, setFooterCode] = useState('');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<ModeFilter>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const joinDialog = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const landingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = landingRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (targets.length === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.setAttribute('data-revealed', 'true'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleCreateRoom = () => {
    if (isCreating) return;
    setIsCreating(true);
    const chosenName =
      localStorage.getItem('photobooth_username')?.trim() ||
      'Guest ' + Math.floor(100 + Math.random() * 900);
    localStorage.setItem('photobooth_username', chosenName);
    let settled = false;
    const enterFallback = () => {
      if (settled) return;
      settled = true;
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      sessionStorage.setItem('photobooth_pid_' + code, 'local-host');
      router.push('/room/' + code);
    };
    if (isStandalone || !socket || !isConnected) {
      enterFallback();
      return;
    }
    const timer = window.setTimeout(enterFallback, 2500);
    try {
      socket.emit(
        SocketEvents.ROOM_CREATE,
        { name: chosenName },
        (res: { success?: boolean; room?: { id: string }; participant?: { id: string } }) => {
          window.clearTimeout(timer);
          if (settled) return;
          if (res?.success && res.room && res.participant) {
            settled = true;
            sessionStorage.setItem('photobooth_pid_' + res.room.id, res.participant.id);
            router.push('/room/' + res.room.id);
          } else {
            enterFallback();
          }
        }
      );
    } catch {
      window.clearTimeout(timer);
      enterFallback();
    }
  };

  const openJoinModal = () => {
    setMobileMenuOpen(false);
    joinDialog.current?.showModal();
  };

  const handleJoinWithCode = (event: React.FormEvent) => {
    event.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code) router.push('/room/' + code);
  };

  const handleFooterJoin = (event: React.FormEvent) => {
    event.preventDefault();
    const code = footerCode.trim().toUpperCase();
    if (code) router.push('/room/' + code);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % PROCESS_STEPS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + PROCESS_STEPS.length) % PROCESS_STEPS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = PROCESS_STEPS.length - 1;
    else return;

    event.preventDefault();
    setActiveStepIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  const activeStep = PROCESS_STEPS[activeStepIndex];
  const visibleModes =
    activeFilter === 'All' ? MODES : MODES.filter((mode) => mode.category === activeFilter);

  return (
    <div ref={landingRef} className="rb-landing">
      {/* ─── Hero Section: 1970s Analog Camera Magazine Poster ─── */}
      <section className="rb-hero rb-hero-poster" aria-label="Retrobooth introduction">
        <div className="rb-grain rb-poster-grain" aria-hidden="true" />

        {/* Flat Print Masthead */}
        <header className="rb-masthead" data-hero-anim="nav">
          <nav className="rb-masthead-inner" aria-label="Primary">
            <a href="/" className="rb-masthead-brand" aria-label="Retrobooth home">
              <Camera size={18} strokeWidth={2.2} aria-hidden="true" />
              <span className="rb-masthead-word">Retrobooth</span>
              <span className="rb-masthead-vol">VOL. 04</span>
            </a>

            <div className="rb-masthead-links">
              <a href="#the-roll">THE ROLL</a>
              <a href="#darkroom">DARKROOM</a>
              <a href="#step-in">STEP IN</a>
            </div>

            <div className="rb-masthead-right">
              <button
                type="button"
                className="rb-btn-print rb-masthead-cta"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? 'OPENING…' : 'OPEN BOOTH'}
              </button>
              <button
                type="button"
                className="rb-masthead-toggle"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="rb-mobile-nav"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </nav>

          {mobileMenuOpen && (
            <div id="rb-mobile-nav" className="rb-masthead-drawer">
              <a href="#the-roll" onClick={() => setMobileMenuOpen(false)}>The Roll</a>
              <a href="#darkroom" onClick={() => setMobileMenuOpen(false)}>Darkroom</a>
              <a href="#step-in" onClick={() => setMobileMenuOpen(false)}>Step In</a>
              <button type="button" className="rb-btn-print rb-drawer-join" onClick={openJoinModal}>
                Join with a code <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </header>

        {/* Asymmetric 54/46 Magazine Poster Split */}
        <div className="rb-hero-grid">
          <div className="rb-poster-col" data-hero-anim="left">
            <div className="rb-issue-strip">
              <span>ISSUE NO. 01</span>
              <span className="rb-issue-dot" aria-hidden="true" />
              <span>35MM ONLINE BOOTH</span>
              <span className="rb-issue-dot" aria-hidden="true" />
              <span>FREE</span>
            </div>

            <h1 className="rb-poster-title">
              <span className="rb-poster-line">Retro</span>
              <span className="rb-poster-line rb-poster-italic">booth.</span>
            </h1>

            <p className="rb-poster-deck">
              Same moment, miles apart. Open a private room, pose live together over video, and
              print the exact same four-frame strip whenever you want.
            </p>

            <div className="rb-poster-actions">
              <button
                type="button"
                className="rb-btn-print rb-btn-shutter rb-hero-cta"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? 'OPENING BOOTH…' : 'OPEN A BOOTH'}
                <ChevronRight size={16} strokeWidth={2.6} className="rb-arrow" aria-hidden="true" />
              </button>
              <button type="button" className="rb-poster-link" onClick={openJoinModal}>
                Join with a code
              </button>
            </div>

            <div className="rb-spec-ticket" role="list" aria-label="Booth specifications">
              <div className="rb-spec-cell" role="listitem">
                <span className="rb-spec-key">FORMAT</span>
                <strong className="rb-spec-val">4-STRIP / GIF</strong>
              </div>
              <div className="rb-spec-cell" role="listitem">
                <span className="rb-spec-key">SHUTTER</span>
                <strong className="rb-spec-val">SYNC 3·2·1</strong>
              </div>
              <div className="rb-spec-cell" role="listitem">
                <span className="rb-spec-key">ACCESS</span>
                <strong className="rb-spec-val">NO SIGN-UP</strong>
              </div>
            </div>
          </div>

          <div className="rb-viewfinder-col" data-hero-anim="camera">
            <div className="rb-vf-frame">
              <div className="rb-vf-stripes" aria-hidden="true" />

              {/* Viewfinder corner registration brackets */}
              <span className="rb-vf-cross rb-vf-tl" aria-hidden="true" />
              <span className="rb-vf-cross rb-vf-tr" aria-hidden="true" />
              <span className="rb-vf-cross rb-vf-bl" aria-hidden="true" />
              <span className="rb-vf-cross rb-vf-br" aria-hidden="true" />

              {/* Optical readouts */}
              <span className="rb-vf-readout rb-vf-readout-top" aria-hidden="true">
                <span className="rb-vf-rec" /> 35MM · LIVE VIEW
              </span>
              <span className="rb-vf-readout rb-vf-readout-bot" aria-hidden="true">
                ƒ/2.0 · 23MM · 1/125
              </span>

              {/* 3D Rotating WebGL Camera */}
              <div className="rb-vf-camera-stage">
                <VintageCamera />
              </div>

              {/* 35mm vertical sprocket hole edge */}
              <div className="rb-vf-sprockets" aria-hidden="true" />

              {/* Angled vintage paper sticker */}
              <div className="rb-vf-sticker" aria-hidden="true">
                <span>LIVE 3D</span>
                <strong>ROLL 01</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Espresso Contact-Sheet Ticker Bar */}
        <div className="rb-poster-ticker" data-hero-anim="meta">
          <div className="rb-poster-ticker-inner">
            <span>01A · INSTANT ROOM</span>
            <span>02A · P2P WEBRTC VIDEO</span>
            <span>03A · SYNCED COUNTDOWN</span>
            <span>04A · PNG &amp; GIF EXPORT</span>
          </div>
        </div>
      </section>

      <main className="rb-zine-main">
        {/* ─── Band 1: 35mm Contact Sheet Strip (Darkroom Table) ─── */}
        <section id="the-roll" className="rb-sheet-band" aria-labelledby="sheet-heading">
          <div className="rb-zine-wrap">
            <div className="rb-sheet-head" data-reveal="">
              <div>
                <span className="rb-zine-kicker">ROLL 01 · CONTACT SHEET</span>
                <h2 id="sheet-heading" className="rb-zine-h2">
                  Four frames.
                  <br />
                  <em>One shared moment.</em>
                </h2>
              </div>
              <p className="rb-sheet-lead">
                Click any exposure on the strip to inspect the frame — no accounts, no downloads,
                just one synced shutter across any distance.
              </p>
            </div>

            <div className="rb-sprocket-rail" aria-hidden="true" />
            <div className="rb-sheet-strip" role="tablist" aria-label="Contact sheet frames" data-reveal="">
              {PROCESS_STEPS.map((step, index) => {
                const isActive = index === activeStepIndex;
                return (
                  <button
                    key={step.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${step.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${step.id}`}
                    tabIndex={isActive ? 0 : -1}
                    className={`rb-sheet-frame ${isActive ? 'is-selected' : ''}`}
                    onClick={() => setActiveStepIndex(index)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                  >
                    <span className="rb-sheet-edge">
                      <span>{step.num}A</span>
                      <span>{step.label}</span>
                    </span>
                    <span className="rb-sheet-photo">
                      <img src={step.image} alt={step.alt} />
                      {isActive && <span className="rb-grease-mark" aria-hidden="true">PICK</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="rb-sprocket-rail" aria-hidden="true" />

            <div
              role="tabpanel"
              id={`panel-${activeStep.id}`}
              aria-labelledby={`tab-${activeStep.id}`}
              className="rb-sheet-note"
              tabIndex={0}
            >
              <div className="rb-sheet-note-meta">
                <span>EXPOSURE {activeStep.num}A</span>
                <span>{activeStep.label}</span>
              </div>
              <div className="rb-sheet-note-body">
                <h3>{activeStep.title}</h3>
                <p>{activeStep.description}</p>
              </div>
              <button
                type="button"
                className="rb-btn-print rb-btn-shutter"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? 'OPENING…' : 'SHOOT ROLL 01'}
                <ArrowRight size={15} className="rb-arrow" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* ─── Band 2: Prints Tossed on the Darkroom Desk ─── */}
        <section id="darkroom" className="rb-lab-band" aria-labelledby="lab-heading">
          <div className="rb-zine-wrap">
            <div className="rb-lab-head" data-reveal="">
              <div>
                <span className="rb-zine-kicker rb-kicker-rust">DARKROOM · FILM STOCKS</span>
                <h2 id="lab-heading" className="rb-zine-h2 rb-h2-dark">
                  Pick your <em>chemistry.</em>
                </h2>
              </div>
              <p className="rb-lab-sub">
                Every booth ships with analog tones, draggable retro stickers, live WebRTC video,
                and instant PNG or looping GIF prints.
              </p>
            </div>

            <div className="rb-prints-spread" data-reveal="">
              {MODES.map((mode, idx) => (
                <article
                  key={mode.id}
                  className={`rb-print-card rb-print-tilt-${idx + 1}`}
                >
                  <div className="rb-print-tape" aria-hidden="true" />
                  <div className="rb-print-photo">
                    <img src={mode.image} alt={mode.alt} />
                  </div>
                  <div className="rb-print-caption">
                    <span className="rb-print-stock">{mode.stock}</span>
                    <h3>{mode.title}</h3>
                    <p>{mode.description}</p>
                    <button
                      type="button"
                      className="rb-btn-print rb-print-btn"
                      onClick={handleCreateRoom}
                      disabled={isCreating}
                    >
                      LOAD {mode.category.toUpperCase()}
                      <ArrowRight size={14} className="rb-arrow" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Band 3: Bold Orange Admit-One Ticket Poster ─── */}
        <section id="step-in" className="rb-ticket-band" aria-labelledby="ticket-heading">
          <div className="rb-zine-wrap">
            <div className="rb-ticket-poster" data-reveal="">
              <div className="rb-ticket-copy">
                <span className="rb-ticket-eyebrow">CURTAIN OPEN · 24/7 · FREE</span>
                <h2 id="ticket-heading">
                  Pull the curtain.
                  <br />
                  <em>Take the shot.</em>
                </h2>
                <p>
                  No accounts, no waiting room clutter — just share a six-character code and keep
                  the strip forever.
                </p>
                <button
                  type="button"
                  className="rb-btn-print rb-ticket-cta"
                  onClick={handleCreateRoom}
                  disabled={isCreating}
                >
                  {isCreating ? 'OPENING BOOTH…' : 'OPEN A BOOTH'}
                  <ChevronRight size={17} strokeWidth={2.6} className="rb-arrow" aria-hidden="true" />
                </button>
              </div>

              <div className="rb-admit-ticket">
                <div className="rb-admit-stub">
                  <span>ADMIT ONE</span>
                  <strong>BOOTH</strong>
                </div>
                <div className="rb-admit-body">
                  <span className="rb-admit-label">HAVE A FRIEND&apos;S CODE?</span>
                  <form className="rb-admit-form" onSubmit={handleFooterJoin}>
                    <label htmlFor="footer-room-code" className="rb-sr-only">
                      Enter room code
                    </label>
                    <input
                      id="footer-room-code"
                      type="text"
                      value={footerCode}
                      onChange={(e) => setFooterCode(e.target.value.toUpperCase())}
                      placeholder="AB12CD"
                      maxLength={8}
                      autoComplete="off"
                    />
                    <button
                      type="submit"
                      className="rb-btn-print rb-admit-btn"
                      disabled={!footerCode.trim()}
                    >
                      STEP IN <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </form>
                  <div className="rb-admit-meta">
                    <span>4-FRAME STRIP</span>
                    <span>P2P LIVE</span>
                    <span>GIF LOOP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ─── Minimalist Print Colophon Footer ─── */}
      <footer className="rb-colophon">
        <div className="rb-zine-wrap rb-colophon-bar">
          <a href="/" className="rb-masthead-brand">
            <Camera size={16} strokeWidth={2.2} aria-hidden="true" />
            <span className="rb-masthead-word">Retrobooth</span>
          </a>
          <div className="rb-colophon-meta">
            <span>BROWSER NATIVE</span>
            <span>·</span>
            <span>P2P WEBRTC</span>
            <span>·</span>
            <span>NO SIGN-UP</span>
            <span>·</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="rb-colophon-links">
            <a href="#the-roll">The Roll</a>
            <a href="#darkroom">Darkroom</a>
            <button type="button" onClick={openJoinModal}>Join Room</button>
          </div>
        </div>
        <div className="rb-colophon-mark" aria-hidden="true">
          Retrobooth.
        </div>
      </footer>

      {/* ─── Join Room Modal Dialog ─── */}
      <dialog
        ref={joinDialog}
        className="rb-dialog"
        aria-labelledby="rb-join-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) joinDialog.current?.close();
        }}
      >
        <div className="rb-dialog-inner">
          <div className="rb-dialog-head">
            <h2 id="rb-join-title">Join a room</h2>
            <button
              type="button"
              className="rb-dialog-close"
              onClick={() => joinDialog.current?.close()}
              aria-label="Close join dialog"
            >
              <X size={18} />
            </button>
          </div>
          <p className="rb-dialog-desc">Enter the room code your friend shared with you.</p>
          <form onSubmit={handleJoinWithCode} className="rb-dialog-form">
            <label htmlFor="rb-join-code" className="rb-mono-label">
              ROOM CODE
            </label>
            <input
              id="rb-join-code"
              type="text"
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              placeholder="AB12CD"
              maxLength={8}
              autoFocus
              autoComplete="off"
              required
              className="rb-dialog-input"
            />
            <button
              type="submit"
              disabled={!joinCode.trim()}
              className="rb-btn rb-btn-black rb-dialog-submit"
            >
              Enter the room <ArrowRight size={16} className="rb-arrow" aria-hidden="true" />
            </button>
          </form>
        </div>
      </dialog>
    </div>
  );
}
