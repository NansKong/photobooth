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
      'Open a private room in one click and drop the six-letter code to your partner or friends — no matter what city or time zone they are in.',
    meta: 'FRAME 01 / 04 · LONG DISTANCE',
    image: '/images/editorial-film-studio.jpg',
    alt: 'Vintage 35mm film rolls and contact sheets ready for a private online booth session',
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
    image: '/images/editorial-polaroid-friends.jpg',
    alt: 'Warm sunlit candid pose with a printed retro photo strip',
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
    image: '/images/mode-flash.jpg',
    alt: 'Playful nineties flash capture moment right as the countdown hits zero',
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
    image: '/images/editorial-hands-strip.jpg',
    alt: 'Hands holding and exchanging a glossy freshly printed retro photobooth strip',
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
    image: '/images/mode-portra.jpg',
    alt: 'Warm golden analog portrait styled like Kodak Portra 400 film',
    description: 'Sunlit skin tones, creamy highlights, and subtle shadow warmth.',
  },
  {
    id: 'mono',
    category: 'Monochrome',
    title: 'Silver Mono',
    stock: 'TRI-X 400 · CLASSIC',
    image: '/images/mode-mono.jpg',
    alt: 'High-contrast black and white silver gelatin portrait',
    description: 'Rich graphite shadows and crisp editorial contrast with fine grain.',
  },
  {
    id: 'flash',
    category: 'Flash',
    title: '90s Disposable',
    stock: 'FLASH 800 · LATE NIGHT',
    image: '/images/mode-flash.jpg',
    alt: 'Candid nineties flash portrait from a late-night long-distance photobooth session',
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
      {/* ─── Hero Section ─── */}
      <section className="rb-hero" aria-label="Retrobooth introduction">
        <div className="rb-hero-backdrop" aria-hidden="true" />
        <div className="rb-grain" aria-hidden="true" />

        {/* Floating Glass Pill Navigation */}
        <header className="rb-nav-wrap" data-hero-anim="nav">
          <nav className="rb-nav-pill" aria-label="Primary">
            <a href="/" className="rb-brand" aria-label="Retrobooth home">
              <Camera size={18} strokeWidth={2.2} aria-hidden="true" />
              <span>retrobooth</span>
            </a>

            <div className="rb-nav-links">
              <a href="#about">ABOUT</a>
              <a href="#how-it-works">HOW IT WORKS</a>
              <a href="#modes">MODES</a>
              <a href="#features">FEATURES</a>
              <a href="#formats">FORMATS</a>
            </div>

            <div className="rb-nav-right">
              <button
                type="button"
                className="rb-btn rb-btn-white rb-nav-cta"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? 'OPENING…' : 'OPEN A BOOTH'}
              </button>
              <button
                type="button"
                className="rb-nav-menu-toggle"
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
            <div id="rb-mobile-nav" className="rb-mobile-drawer">
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
              <a href="#modes" onClick={() => setMobileMenuOpen(false)}>Modes</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
              <a href="#formats" onClick={() => setMobileMenuOpen(false)}>Formats</a>
              <button type="button" className="rb-mobile-join" onClick={openJoinModal}>
                Join with a code <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}
        </header>

        {/* Massive Wordmark behind 3D Camera */}
        <div className="rb-hero-wordmark-wrap" aria-hidden="true" data-hero-anim="wordmark">
          <p className="rb-hero-wordmark">Retrobooth</p>
        </div>

        {/* 3D Rotating WebGL Vintage Camera */}
        <div className="rb-hero-camera" data-hero-anim="camera">
          <VintageCamera />
        </div>

        {/* Foreground Hero Editorial Overlays */}
        <div className="rb-hero-content">
          <div className="rb-hero-left" data-hero-anim="left">
            <span className="rb-hero-badge">
              <span className="rb-badge-line" aria-hidden="true" />
              <span className="rb-badge-code">EXP 01</span>
              <span className="rb-badge-sep" aria-hidden="true">/</span>
              <span>Together, anywhere</span>
            </span>
            <h1 className="rb-hero-subtitle">
              Same moment,
              <br />
              miles apart
            </h1>
          </div>

          <div className="rb-hero-right" data-hero-anim="right">
            <div className="rb-bracket-blurb">
              <p>
                An online photobooth for long-distance friends and couples. Open a room, pose live
                together, and save the same strip whenever you want.
              </p>
            </div>
            <div className="rb-hero-actions">
              <button
                type="button"
                className="rb-btn rb-btn-white rb-hero-cta"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? 'OPENING BOOTH…' : 'START A BOOTH'}
                <ChevronRight size={16} strokeWidth={2.4} className="rb-arrow" aria-hidden="true" />
              </button>
              <button type="button" className="rb-hero-text-link" onClick={openJoinModal}>
                Join with code
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Hairline Meta Strip */}
        <div className="rb-hero-bottom" data-hero-anim="meta">
          <div className="rb-hero-bottom-inner">
            <span className="rb-mono-meta">ZERO SIGN-UP · ANYTIME</span>
            <span className="rb-mono-meta rb-hero-bottom-right">
              SYNCED COUNTDOWN <span aria-hidden="true">·</span> P2P WEBRTC <span aria-hidden="true">·</span> NO SIGN-UP
            </span>
          </div>
        </div>
      </section>

      <main>
        {/* ─── Section 1: About Split ─── */}
        <section id="about" className="rb-section rb-section-white" aria-labelledby="about-heading">
          <div className="rb-container">
            <div className="rb-eyebrow" data-reveal="">
              <span className="rb-eyebrow-dot" aria-hidden="true" />
              <span>About Retrobooth</span>
            </div>
            <h2 id="about-heading" className="rb-heading rb-about-heading" data-reveal="">
              Close the distance,
              <br />
              one strip at a time
            </h2>

            <div className="rb-about-grid rb-stagger">
              <div className="rb-about-media-left" data-reveal="">
                <div className="rb-photo-card rb-about-photo-sm">
                  <img
                    src="/images/editorial-polaroid-friends.jpg"
                    alt="Person smiling during a warm sunlit video call with their long-distance partner"
                  />
                </div>
                <div className="rb-stat-card rb-stat-top-right">
                  <strong>Anytime</strong>
                  <span>No Distance Too Far</span>
                </div>
              </div>

              <div className="rb-about-copy" data-reveal="">
                <p>
                  Retrobooth is a live online photobooth made for people separated by distance.
                  Open a private room, send the link, and capture memories together whenever you
                  want — on one shared shutter timer.
                </p>
                <p className="rb-about-copy-muted">
                  Even when you are in different cities or time zones, you leave with the same warm
                  analog photo strip, custom stickers, and animated GIF worth keeping.
                </p>
                <button
                  type="button"
                  className="rb-btn rb-btn-lime"
                  onClick={handleCreateRoom}
                  disabled={isCreating}
                >
                  {isCreating ? 'Opening booth…' : 'Open a photobooth'}
                  <ArrowRight size={16} className="rb-arrow" aria-hidden="true" />
                </button>
              </div>

              <div className="rb-about-media-right" data-reveal="">
                <div className="rb-photo-card rb-about-photo-lg">
                  <img
                    src="/images/editorial-film-studio.jpg"
                    alt="Vintage 35mm film rolls and contact sheets arranged on a warm studio desk"
                  />
                </div>
                <div className="rb-stat-card rb-stat-top-left">
                  <strong>100%</strong>
                  <span>Browser Native</span>
                </div>
                <div className="rb-stat-card rb-stat-bottom-right">
                  <strong>0ms</strong>
                  <span>Account Friction</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 2: Interactive 01–04 Process ─── */}
        <section
          id="how-it-works"
          className="rb-section rb-section-cream"
          aria-labelledby="process-heading"
        >
          <div className="rb-container">
            <div className="rb-eyebrow" data-reveal="">
              <span className="rb-eyebrow-dot" aria-hidden="true" />
              <span>Simple process</span>
            </div>
            <h2 id="process-heading" className="rb-heading" data-reveal="">
              From a link to a
              <br />
              printed strip
            </h2>

            <div className="rb-process-tabs" role="tablist" aria-label="Booth steps" data-reveal="">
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
                    className={`rb-process-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveStepIndex(index)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                  >
                    <span className="rb-process-tab-label">{step.label}</span>
                    <span className="rb-process-tab-num">{step.num}</span>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id={`panel-${activeStep.id}`}
              aria-labelledby={`tab-${activeStep.id}`}
              className="rb-process-panel"
              tabIndex={0}
            >
              <div key={activeStep.id} className="rb-process-panel-inner">
                <div className="rb-process-copy">
                  <span className="rb-mono-label">{activeStep.meta}</span>
                  <h3>{activeStep.title}</h3>
                  <p>{activeStep.description}</p>
                </div>

                <div className="rb-process-visual">
                  <img
                    src={activeStep.image}
                    alt={activeStep.alt}
                    className={activeStep.toneClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Section 3: 3-Card Modes Showcase ─── */}
        <section id="modes" className="rb-section rb-section-white" aria-labelledby="modes-heading">
          <div className="rb-container">
            <div className="rb-section-header" data-reveal="">
              <div>
                <div className="rb-eyebrow">
                  <span className="rb-eyebrow-dot" aria-hidden="true" />
                  <span>Film stocks</span>
                </div>
                <h2 id="modes-heading" className="rb-heading">
                  Explore booth modes
                </h2>
              </div>

              <div className="rb-filter-group" role="group" aria-label="Filter booth modes">
                {MODE_FILTERS.map((filter) => {
                  const isActive = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      aria-pressed={isActive}
                      className={`rb-filter-pill ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveFilter(filter)}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rb-modes-grid" data-filter={activeFilter} data-reveal="">
              {visibleModes.map((mode) => (
                <article key={mode.id} className="rb-mode-card">
                  <img src={mode.image} alt={mode.alt} className="rb-mode-image" />
                  <div className="rb-mode-scrim" aria-hidden="true" />
                  <div className="rb-mode-content">
                    <span className="rb-mode-stock">{mode.stock}</span>
                    <h3>{mode.title}</h3>
                    <p>{mode.description}</p>
                    <button
                      type="button"
                      className="rb-mode-cta"
                      onClick={handleCreateRoom}
                      disabled={isCreating}
                    >
                      Try mode <ArrowRight size={14} className="rb-arrow" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 4: Asymmetric Bento Features ─── */}
        <section
          id="features"
          className="rb-section rb-section-cream"
          aria-labelledby="features-heading"
        >
          <div className="rb-container">
            <div className="rb-section-header" data-reveal="">
              <div>
                <div className="rb-eyebrow">
                  <span className="rb-eyebrow-dot" aria-hidden="true" />
                  <span>Inside the booth</span>
                </div>
                <h2 id="features-heading" className="rb-heading">
                  Everything you need in
                  <br />
                  one private room
                </h2>
              </div>

              <button
                type="button"
                className="rb-btn rb-btn-lime"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                {isCreating ? 'Opening booth…' : 'Open a photobooth'}
                <ArrowRight size={16} className="rb-arrow" aria-hidden="true" />
              </button>
            </div>

            <div className="rb-bento-grid rb-stagger">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className={`rb-bento-card ${feature.span === 'wide' ? 'rb-bento-wide' : ''}`}
                    data-reveal=""
                  >
                    <span className="rb-bento-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── Section 5: 2-Card Formats Panel ─── */}
        <section id="formats" className="rb-section rb-section-white" aria-labelledby="formats-heading">
          <div className="rb-container">
            <div className="rb-section-header" data-reveal="">
              <div>
                <div className="rb-eyebrow">
                  <span className="rb-eyebrow-dot" aria-hidden="true" />
                  <span>Choose a format</span>
                </div>
                <h2 id="formats-heading" className="rb-heading">
                  Two ways to shoot
                  <br />
                  your next roll
                </h2>
              </div>

              <button
                type="button"
                className="rb-btn rb-btn-lime"
                onClick={handleCreateRoom}
                disabled={isCreating}
              >
                Always free <ArrowRight size={16} className="rb-arrow" aria-hidden="true" />
              </button>
            </div>

            <div className="rb-formats-grid rb-stagger">
              <article className="rb-format-card rb-format-classic" data-reveal="">
                <div className="rb-format-top">
                  <span className="rb-format-badge">
                    <Film size={14} aria-hidden="true" />
                    SOLO &amp; QUICK STRIPS
                  </span>
                  <span className="rb-format-icon" aria-hidden="true">
                    <Images size={20} />
                  </span>
                </div>

                <h3>Classic Solo Booth</h3>
                <p className="rb-format-price">
                  Free <span>/ instant browser capture</span>
                </p>

                <ul className="rb-format-list">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    4-frame vertical strip &amp; 2×2 grid layouts
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Portra, Mono, and Disposable film presets
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Custom frames, date stamps, and stickers
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    High-resolution PNG download right away
                  </li>
                </ul>

                <button
                  type="button"
                  className="rb-btn rb-btn-black"
                  onClick={handleCreateRoom}
                  disabled={isCreating}
                >
                  {isCreating ? 'Opening booth…' : 'Start solo booth'}
                </button>
              </article>

              <article className="rb-format-card rb-format-live" data-reveal="">
                <div className="rb-format-top">
                  <span className="rb-format-badge rb-format-badge-lime">
                    <Users size={14} aria-hidden="true" />
                    MOST POPULAR
                  </span>
                  <span className="rb-format-icon" aria-hidden="true">
                    <Video size={20} />
                  </span>
                </div>

                <h3>Live Group Booth</h3>
                <p className="rb-format-price">
                  Free <span>/ peer-to-peer rooms</span>
                </p>

                <ul className="rb-format-list">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Share a 6-letter code or QR invite link
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Low-latency WebRTC video &amp; live room chat
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Synchronized 3-2-1 countdown across devices
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Export shared strips &amp; animated GIF loops
                  </li>
                </ul>

                <button
                  type="button"
                  className="rb-btn rb-btn-black"
                  onClick={handleCreateRoom}
                  disabled={isCreating}
                >
                  {isCreating ? 'Opening booth…' : 'Open group booth'}
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* ─── Section 6: Atmospheric Closing Banner ─── */}
        <section className="rb-section rb-section-banner" aria-labelledby="closing-heading">
          <div className="rb-container">
            <div className="rb-banner" data-reveal="">
              <img
                src="/images/editorial-golden-banner.jpg"
                alt="Golden hour warm vintage photobooth backdrop"
                className="rb-banner-img"
              />
              <div className="rb-banner-scrim" aria-hidden="true" />
              <div className="rb-grain" aria-hidden="true" />

              <div className="rb-banner-top">
                <h2 id="closing-heading">
                  Capture Memories
                  <br />
                  Across Any Distance
                </h2>

                <div className="rb-banner-actions">
                  <p>No accounts, no installs — just open a room and pose together whenever you want.</p>
                  <div className="rb-banner-buttons">
                    <button
                      type="button"
                      className="rb-btn rb-btn-white"
                      onClick={handleCreateRoom}
                      disabled={isCreating}
                    >
                      {isCreating ? 'OPENING…' : 'OPEN A BOOTH'}
                      <ChevronRight size={15} className="rb-arrow" aria-hidden="true" />
                    </button>
                    <button type="button" className="rb-btn rb-btn-ghost" onClick={openJoinModal}>
                      JOIN WITH CODE
                    </button>
                  </div>
                </div>
              </div>

              <div className="rb-banner-stats">
                {CLOSING_STATS.map((stat) => (
                  <div key={stat.label} className="rb-banner-stat">
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ─── Editorial Footer ─── */}
      <footer className="rb-footer">
        <div className="rb-container">
          <div className="rb-footer-grid">
            <div className="rb-footer-brand">
              <a href="/" className="rb-footer-logo">
                <Camera size={20} strokeWidth={2.2} aria-hidden="true" />
                <span>retrobooth</span>
              </a>
              <p>An online photobooth for long-distance friends, couples, and family capturing memories anytime.</p>
              <form className="rb-footer-join" onSubmit={handleFooterJoin}>
                <label htmlFor="footer-room-code" className="rb-sr-only">
                  Enter room code
                </label>
                <input
                  id="footer-room-code"
                  type="text"
                  value={footerCode}
                  onChange={(e) => setFooterCode(e.target.value.toUpperCase())}
                  placeholder="Enter room code"
                  maxLength={8}
                  autoComplete="off"
                />
                <button type="submit" disabled={!footerCode.trim()}>
                  Join <ArrowRight size={14} aria-hidden="true" />
                </button>
              </form>
            </div>

            <div className="rb-footer-cols">
              <div>
                <h3>Explore</h3>
                <ul>
                  <li><a href="#about">About</a></li>
                  <li><a href="#how-it-works">How it works</a></li>
                  <li><a href="#modes">Film modes</a></li>
                  <li><a href="#features">Features</a></li>
                </ul>
              </div>
              <div>
                <h3>Formats</h3>
                <ul>
                  <li><a href="#formats">Classic solo strip</a></li>
                  <li><a href="#formats">Live group booth</a></li>
                  <li>
                    <button type="button" onClick={handleCreateRoom}>
                      Open a room
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={openJoinModal}>
                      Join with a code
                    </button>
                  </li>
                </ul>
              </div>
              <div>
                <h3>Info</h3>
                <ul>
                  <li><span>Browser native</span></li>
                  <li><span>Peer-to-peer WebRTC</span></li>
                  <li><span>No account needed</span></li>
                  <li><span>&copy; {new Date().getFullYear()} Retrobooth</span></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="rb-footer-watermark" aria-hidden="true">
          retrobooth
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
