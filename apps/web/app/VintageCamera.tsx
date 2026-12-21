import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import s from './VintageCamera.module.css';

type Camera = Awaited<ReturnType<typeof import('./rangefinder').mountCamera>>;

export default function VintageCamera() {
  const backdropRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<Camera | null>(null);
  const visibleRef = useRef(true);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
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
      .then(async ({ mountCamera }) => {
        if (controller.signal.aborted || !canvas.current) return;
        const mounted = await mountCamera(canvas.current, controller.signal);
        if (!mounted) return;
        if (controller.signal.aborted) { mounted.dispose(); return; }
        camera.current = mounted;
        mounted.setVisible(visibleRef.current);
        setReady(true);
      })
      .catch(() => { if (!controller.signal.aborted) setReady(false); });

    return () => {
      controller.abort();
      observer?.disconnect();
      camera.current?.dispose();
      camera.current = null;
    };
  }, []);

  return (
    <>
      <div ref={backdropRef} className={s.backdrop} aria-hidden="true">
        <div className={s.stage}>
          {!ready && <div className={s.still} />}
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
