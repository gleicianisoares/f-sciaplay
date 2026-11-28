import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SOUND_SPEED, type Direction } from '@/lib/science/doppler';

// Schematic scene: sound travels at C px/s and the ambulance at C·v/343, so the
// wavefront spacing keeps the real ratio v/c. Wavefronts are emitted every PERIOD
// seconds (a slowed-down stand-in for the 800 Hz wave).
const C = 70, PERIOD = 0.55, OBSERVER_X = 340, Y = 120, LOOP = 9, STATIC_T = 6;
type Status = 'running' | 'paused';
function startX(direction: Direction) { return direction === 'aproximando' ? 70 : 260; }
export function DopplerScene({ speed, direction, preview = false }: { speed: number; direction: Direction; preview?: boolean }) {
  const [t, setT] = useState(STATIC_T);
  const [status, setStatus] = useState<Status>('paused');
  const [reduced, setReduced] = useState(false);
  const time = useRef(0);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setReduced(preference.matches); setStatus(preference.matches ? 'paused' : 'running'); };
    sync(); preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  // New parameters restart the run so the waves match the current settings.
  useEffect(() => { time.current = 0; setT(reduced ? STATIC_T : 0); }, [speed, direction, reduced]);
  useEffect(() => {
    if (status !== 'running') return;
    let frame = 0; let previous: number | undefined;
    const step = (now: number) => {
      const dt = previous === undefined ? 0 : Math.min(now - previous, 50) / 1000;
      previous = now;
      time.current = (time.current + dt) % LOOP;
      setT(time.current);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [status]);
  const sign = direction === 'aproximando' ? 1 : -1;
  const vPx = C * speed / SOUND_SPEED;
  const sourceAt = (time: number) => startX(direction) + sign * vPx * time;
  const waves = [];
  for (let k = Math.floor(t / PERIOD); k >= 0; k--) {
    const r = C * (t - k * PERIOD);
    if (r > 420) break;
    waves.push(<circle key={k} cx={sourceAt(k * PERIOD)} cy={Y} r={r} className="doppler-wave" style={{ opacity: Math.max(0.15, 1 - r / 420) }}/>);
  }
  const x = sourceAt(t);
  const reset = () => { time.current = 0; setT(reduced ? STATIC_T : 0); };
  return <figure className="coaster-figure">
    <svg viewBox="0 0 400 220" role="img" aria-label={`Ambulância ${direction === 'aproximando' ? 'aproximando-se do' : 'afastando-se do'} observador a ${speed} m/s. ${speed === 0 ? 'As ondas ficam igualmente espaçadas.' : 'As ondas ficam mais próximas à frente da ambulância e mais espaçadas atrás dela.'}`}>
      <defs><clipPath id="doppler-clip"><rect width="400" height="220"/></clipPath></defs>
      <line x1="0" y1={Y + 24} x2="400" y2={Y + 24} className="coaster-ground"/>
      <g clipPath="url(#doppler-clip)">{waves}</g>
      <g transform={`translate(${x} ${Y})`} className="doppler-ambulance">
        <g transform={sign < 0 ? 'scale(-1 1)' : undefined}><rect x="-20" y="-12" width="34" height="22" rx="3"/><path d="M14 -6H20L24 2V10H14Z"/><rect x="-11" y="-20" width="8" height="8" rx="2" className="doppler-siren"/><path d="M-6 -5V5M-11 0H-1" className="doppler-cross"/><circle cx="-12" cy="12" r="4" className="coaster-wheel"/><circle cx="14" cy="12" r="4" className="coaster-wheel"/></g>
      </g>
      <g transform={`translate(${OBSERVER_X} ${Y})`} className="doppler-observer"><circle cx="0" cy="-16" r="6"/><path d="M0 -10V8M0 8 -7 22M0 8 7 22M-9 -2H9"/><text y="-28" textAnchor="middle">observador</text></g>
      {!preview && <text x="10" y="20" className="coaster-h-text">{direction === 'aproximando' ? '→ aproximando-se' : '← afastando-se'} · {speed} m/s</text>}
    </svg>
    <figcaption>Representação esquemática: ondas desaceleradas para observação, mantendo a proporção entre a velocidade da ambulância e a do som.</figcaption>
    {!preview && <div className="orbital-animation-controls">
      <Button variant="outline" size="icon" disabled={reduced} title={status === 'running' ? 'Pausar' : 'Iniciar'} aria-label={status === 'running' ? 'Pausar' : 'Iniciar'} onClick={() => setStatus(status === 'running' ? 'paused' : 'running')}>{status === 'running' ? <Pause/> : <Play/>}</Button>
      <Button variant="outline" size="icon" title="Reiniciar" aria-label="Reiniciar" onClick={reset}><RotateCcw/></Button>
      <span role="status">{reduced ? 'Movimento reduzido: imagem estática' : status === 'running' ? 'Ondas em movimento' : 'Animação pausada'}</span>
    </div>}
  </figure>;
}
