import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import s from './VintageCamera.module.css';

type Camera = ReturnType<typeof import('./rangefinder').mountCamera>;

export default function VintageCamera() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<Camera | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    import('./rangefinder').then(({ mountCamera }) => {
      if (!active || !canvas.current) return;
      camera.current = mountCamera(canvas.current, false);
      setReady(true);
    }).catch(() => setReady(false));
    return () => {
      active = false;
      camera.current?.dispose();
      camera.current = null;
    };
  }, []);

  return <>
    <div className={s.backdrop} aria-hidden="true">
      <div className={s.stage}>
        {!ready && <div className={s.still}>Retro <small>MADE IN HEARTS</small></div>}
        <canvas ref={canvas} />
      </div>
    </div>
    {ready && <button type="button" className={s.control} aria-label={paused ? 'Play camera rotation' : 'Pause camera rotation'}
      onClick={() => { camera.current?.pause(!paused); setPaused(!paused); }}>
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>}
  </>;
}
