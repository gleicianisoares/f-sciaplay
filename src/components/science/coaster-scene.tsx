import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { analyzeLoop, speedAtAngle } from '@/lib/science/coaster';
import { useLearning } from './progress-context';

// Drawing scale: 13 px per metre, so heights and radii keep their real proportion.
const S = 13, GROUND = 232, CX = 262, START_X = 34, EXIT_X = 396;
type Pt = [number, number];
type Curve = [Pt, Pt, Pt, Pt];
type Status = 'idle' | 'running' | 'paused' | 'success' | 'fail';
type Sim = { phase: 'ramp' | 'loop' | 'exit'; t: number; theta: number };
function geometry(height: number, radius: number) {
  const R = radius * S, cy = GROUND - R, topY = GROUND - height * S;
  const p: Curve = [[START_X, topY], [START_X + 80, topY], [CX - 125, GROUND], [CX - 45, GROUND]];
  return { R, cy, topY, p };
}
function bezier(p: Curve, t: number) {
  const u = 1 - t;
  const at = (i: 0 | 1) => u ** 3 * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t ** 3 * p[3][i];
  const d = (i: 0 | 1) => 3 * u * u * (p[1][i] - p[0][i]) + 6 * u * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]);
  return { x: at(0), y: at(1), angle: Math.atan2(d(1), d(0)) * 180 / Math.PI };
}
export function CoasterScene({ preview = false }: { preview?: boolean }) {
  const { coaster } = useLearning();
  const { height, radius } = coaster;
  const result = analyzeLoop(height, radius);
  const g = geometry(height, radius);
  const [status, setStatus] = useState<Status>('idle');
  const [reduced, setReduced] = useState(false);
  const cart = useRef<SVGGElement>(null);
  const sim = useRef<Sim>({ phase: 'ramp', t: 0, theta: 0 });
  const live = useRef({ height, radius, result, g });
  live.current = { height, radius, result, g };
  const draw = () => {
    const { g: geo } = live.current, s = sim.current;
    let x: number, y: number, angle: number;
    if (s.phase === 'ramp') {
      if (s.t < 0.8) ({ x, y, angle } = bezier(geo.p, s.t / 0.8));
      else { x = CX - 45 + 45 * (s.t - 0.8) / 0.2; y = GROUND; angle = 0; }
    } else if (s.phase === 'loop') {
      x = CX + geo.R * Math.sin(s.theta); y = geo.cy + geo.R * Math.cos(s.theta);
      angle = Math.atan2(-Math.sin(s.theta), Math.cos(s.theta)) * 180 / Math.PI;
    } else { x = CX + (EXIT_X - 20 - CX) * s.t; y = GROUND; angle = 0; }
    cart.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
  };
  const finish = () => {
    const { result: res } = live.current;
    if (res.completes) { sim.current = { phase: 'exit', t: 1, theta: 0 }; setStatus('success'); }
    else { sim.current = { phase: 'loop', t: 1, theta: res.endAngle }; setStatus('fail'); }
    draw();
  };
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync(); preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  // New height or radius: a new run, so the cart returns to the start.
  useEffect(() => { sim.current = { phase: 'ramp', t: 0, theta: 0 }; setStatus('idle'); draw(); }, [height, radius]);
  useEffect(() => {
    if (status !== 'running') return;
    let frame = 0; let previous: number | undefined;
    const step = (time: number) => {
      const dt = previous === undefined ? 0 : Math.min(time - previous, 50) / 1000;
      previous = time;
      const s = sim.current, { height: h, radius: r, result: res } = live.current;
      if (s.phase === 'ramp') { s.t += dt / 1.5; if (s.t >= 1) { s.phase = 'loop'; s.theta = 0; } }
      else if (s.phase === 'loop') {
        // Angular speed follows the modelled v(θ)/r, slowed 2× for readability.
        const omega = Math.max(0.5, speedAtAngle(h, r, s.theta) / r * 0.5);
        s.theta = Math.min(s.theta + omega * dt, res.endAngle);
        if (s.theta >= res.endAngle) { if (res.completes) { s.phase = 'exit'; s.t = 0; } else { draw(); setStatus('fail'); return; } }
      } else { s.t += dt / 0.9; if (s.t >= 1) { s.t = 1; draw(); setStatus('success'); return; } }
      draw();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [status]);
  const start = () => {
    if (status === 'success' || status === 'fail') sim.current = { phase: 'ramp', t: 0, theta: 0 };
    if (reduced) finish(); else setStatus('running');
  };
  const reset = () => { sim.current = { phase: 'ramp', t: 0, theta: 0 }; setStatus('idle'); draw(); };
  const hMinY = GROUND - result.minimumHeight * S;
  const fail = { x: CX + g.R * Math.sin(result.endAngle), y: g.cy + g.R * Math.cos(result.endAngle) };
  const message = { idle: 'Pronto para partir', running: 'Carrinho em movimento', paused: 'Animação pausada', success: 'Looping completo!', fail: result.failure === 'stall' ? 'O carrinho para e desce de volta' : 'Perda de contato com o trilho' }[status];
  return <figure className="coaster-figure">
    <svg viewBox="0 0 400 260" role="img" aria-label={`Montanha-russa com altura inicial de ${height.toLocaleString('pt-BR')} m e looping de raio ${radius.toLocaleString('pt-BR')} m. ${result.completes ? 'O carrinho completa o looping.' : 'O carrinho não completa o looping.'}`}>
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={(i * 137 + 19) % 390} cy={(i * 53 + 9) % 150} r={i % 4 === 0 ? 1.2 : .6} className="star"/>)}
      <line x1="0" y1={GROUND + 4} x2="400" y2={GROUND + 4} className="coaster-ground"/>
      <line x1={START_X} y1={g.topY} x2={START_X} y2={GROUND + 4} className="coaster-support"/>
      {!preview && <><line x1="12" x2="388" y1={hMinY} y2={hMinY} className="coaster-hmin"/><text x="390" y={hMinY - 5} textAnchor="end" className="coaster-hmin-text">h mín. {result.minimumHeight.toLocaleString('pt-BR')} m</text>
        <text x={START_X + 6} y={g.topY - 7} className="coaster-h-text">h = {height.toLocaleString('pt-BR')} m</text>
        <line x1={CX} y1={g.cy} x2={CX + g.R} y2={g.cy} className="coaster-radius"/><text x={CX + g.R / 2} y={g.cy - 4} textAnchor="middle" className="coaster-h-text">r</text></>}
      <path d={`M${g.p[0].join(' ')}C${g.p[1].join(' ')} ${g.p[2].join(' ')} ${g.p[3].join(' ')}L${EXIT_X} ${GROUND}`} className="coaster-track"/>
      <circle cx={CX} cy={g.cy} r={g.R} className="coaster-track"/>
      {status === 'fail' && <g className="coaster-fail"><circle cx={fail.x} cy={fail.y} r="11"/><text x={fail.x < CX ? fail.x - 15 : fail.x + 15} y={fail.y + 4} textAnchor={fail.x < CX ? 'end' : 'start'}>{result.failure === 'stall' ? 'para' : 'perde contato'}</text></g>}
      <g ref={cart} transform={`translate(${g.p[0][0]} ${g.p[0][1]})`} className="coaster-cart"><rect x="-11" y="-12" width="22" height="9" rx="3"/><circle cx="-6" cy="-2" r="2.6" className="coaster-wheel"/><circle cx="6" cy="-2" r="2.6" className="coaster-wheel"/></g>
    </svg>
    <figcaption>Alturas e raios em proporção real. Velocidade da animação reduzida para facilitar a observação.</figcaption>
    {!preview && <div className="orbital-animation-controls">
      <Button variant="outline" size="icon" title={status === 'running' ? 'Pausar' : 'Iniciar'} aria-label={status === 'running' ? 'Pausar' : 'Iniciar'} onClick={() => status === 'running' ? setStatus('paused') : start()}>{status === 'running' ? <Pause/> : <Play/>}</Button>
      <Button variant="outline" size="icon" title="Reiniciar" aria-label="Reiniciar" onClick={reset}><RotateCcw/></Button>
      <span role="status">{reduced && status === 'idle' ? 'Movimento reduzido: o resultado aparece ao iniciar' : message}</span>
    </div>}
  </figure>;
}
