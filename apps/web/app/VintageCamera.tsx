import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import spin from './Spin.module.css';
import s from './VintageCamera.module.css';

// Facets wrap the lens barrel and the two winding dials, including at profile.
function Cylinder({ count }: { count: number }) {
  return <>
    {Array.from({ length: count }, (_, index) => (
      <i key={index} className={s.facet} style={{
        width: (100 * Math.tan(Math.PI / count) + .5) + '%',
        transform: 'translate(-50%, -50%) rotateZ(' + index * 360 / count + 'deg) translateY(var(--radius)) rotateX(-90deg)',
        filter: 'brightness(' + (1 - .42 * Math.cos(index * 2 * Math.PI / count - .5)) + ')',
      }} />
    ))}
    <div className={s.cap} />
  </>;
}

export default function VintageCamera() {
  const [paused, setPaused] = useState(false);
  return <>
    <div className="camera-stage" aria-hidden="true">
      <div className={spin.turntable + (paused ? ' ' + spin.paused : '')}>
        <div className={s.front}>
          <strong>retrobooth.</strong><span className={s.finder} />
          <span className={s.light} />
        </div>
        <div className={s.lens}><Cylinder count={48} /></div>
        <div className={s.back}>
          <span className={s.finder} />
          <div className={s.film}>COLOR<br /><b>400</b><br />36 EXP.</div>
        </div>
        <div className={s.left} /><div className={s.right} />
        <div className={s.top} /><div className={s.base} />
        <div className={s.dial}><Cylinder count={20} /></div>
        <div className={s.shutter}><Cylinder count={20} /></div>
      </div>
    </div>
    <button type="button" className={s.control} aria-label={paused ? 'Play camera rotation' : 'Pause camera rotation'}
      onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>
  </>;
}
