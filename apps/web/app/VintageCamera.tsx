import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import s from './VintageCamera.module.css';

type Camera = ReturnType<typeof import('./rangefinder').mountCamera>;

export default function VintageCamera() {
  const backdropRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<Camera | null>(null);
  const visibleRef = useRef(true);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const node = backdropRef.current;

    const observer =
      node && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              visibleRef.current = entry.isIntersecting;
              camera.current?.setVisible(entry.isIntersecting);
            },
            { threshold: 0.02 }
          )
        : null;

    if (observer && node) observer.observe(node);

    import('./rangefinder')
      .then(({ mountCamera }) => {
        if (!active || !canvas.current) return;
        const mounted = mountCamera(canvas.current, false);
        camera.current = mounted;
        mounted.setVisible(visibleRef.current);
        setReady(true);
      })
      .catch(() => setReady(false));

    return () => {
      active = false;
      observer?.disconnect();
      camera.current?.dispose();
      camera.current = null;
    };
  }, []);

  return (
    <>
      <div ref={backdropRef} className={s.backdrop} aria-hidden="true">
        <div className={s.stage}>
          {!ready && (
            <div className={s.still}>
              Retro <small>MADE IN HEARTS</small>
            </div>
          )}
          <canvas ref={canvas} />
        </div>
      </div>
      {ready && (
        <button
          type="button"
          className={s.control}
          aria-pressed={paused}
          aria-label={paused ? 'Play camera rotation' : 'Pause camera rotation'}
          onClick={() => {
            const next = !paused;
            camera.current?.pause(next);
            setPaused(next);
          }}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
}
