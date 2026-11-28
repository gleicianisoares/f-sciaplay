import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BETA_MAX, PROPER_TIME_HOURS, earthInterval, formatDuration } from '@/lib/science/relativity';

// Schematic only: the ship's on-screen motion is not to scale. The bars show the two
// calculated intervals between the SAME two events (proper time on the ship vs. Earth frame).
const MAX_HOURS = earthInterval(BETA_MAX);
export function RelativityScene({ beta, preview = false }: { beta: number; preview?: boolean }) {
  const [running, setRunning] = useState(false);
  useEffect(() => { setRunning(!window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const earth = earthInterval(beta);
  const duration = beta === 0 ? 0 : Math.max(1.2, 6 - beta * 5);
  return <div className="relativity-scene">
    <svg viewBox="0 0 400 150" role="img" aria-label={preview ? 'Uma nave espacial viaja pelo espaço, afastando-se da Terra.' : `Nave a ${Math.round(beta * 100)}% da velocidade da luz em relação à Terra. Representação esquemática, fora de escala.`}>
      {[[30, 20], [120, 40], [210, 15], [300, 35], [370, 70], [180, 120], [260, 135], [90, 130]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" className="rel-star"/>)}
      <circle cx="40" cy="80" r="26" className="rel-earth"/><path d="M24 72c8-4 14 3 22-1M30 92c6 3 12-2 20 2" className="rel-earth-line"/>
      <text x="40" y="124" textAnchor="middle" className="rel-label">Terra</text>
      <g className={`rel-ship ${running && duration ? 'moving' : ''}`} style={{ animationDuration: `${duration || 1}s` }}>
        <path d="M110 80 l34 -10 l16 10 l-16 10 z" className="rel-hull"/><path d="M110 74 l-10 -8 l6 14 z M110 86 l-10 8 l6 -14 z" className="rel-fin"/>
        {beta > 0 && <path d="M98 80 h-16" className="rel-flame"/>}
      </g>
    </svg>
    {!preview && <>
      <div className="rel-bars" aria-live="polite">
        <div className="rel-bar"><span>Na nave (tempo próprio)</span><div><i style={{ width: `${PROPER_TIME_HOURS / MAX_HOURS * 100}%` }}/></div><strong>{formatDuration(PROPER_TIME_HOURS)}</strong></div>
        <div className="rel-bar earth"><span>No referencial da Terra</span><div><i style={{ width: `${earth / MAX_HOURS * 100}%` }}/></div><strong>{formatDuration(earth)}</strong></div>
      </div>
      <div className="rel-scene-controls"><Button variant="outline" size="sm" onClick={() => setRunning(r => !r)} disabled={beta === 0}>{running ? <><Pause size={14}/> Pausar nave</> : <><Play size={14}/> Animar nave</>}</Button><p>As barras comparam os intervalos calculados entre os mesmos dois eventos. Não há viagem de volta nem relógios distantes comparados lado a lado.</p></div>
    </>}
  </div>;
}
