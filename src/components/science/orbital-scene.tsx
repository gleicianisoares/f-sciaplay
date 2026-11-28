import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { bodies } from '@/lib/science/model';
import { visualOrbitRadius } from '@/lib/science/orbital';
import { Planet } from './artwork';
import { useLearning } from './progress-context';

export function OrbitalScene({ preview = false }: { preview?: boolean }) {
  const { orbital, updateOrbital } = useLearning();
  const [reduced, setReduced] = useState(false);
  const satellite = useRef<SVGGElement>(null);
  const angle = useRef(0);
  const body = bodies.find(item => item.id === orbital.body) ?? bodies[0];
  const radius = visualOrbitRadius(orbital.altitude);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync(); preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    angle.current = 0;
    satellite.current?.setAttribute('transform', 'rotate(0 180 170)');
  }, [orbital.animationKey]);
  useEffect(() => {
    if (orbital.paused || reduced) return;
    let frame = 0;
    let previous: number | undefined;
    const animate = (time: number) => {
      // One illustrative revolution in 16 seconds, never tied to physical v or T.
      if (previous !== undefined) angle.current = (angle.current + Math.min(time - previous, 64) * 360 / 16000) % 360;
      previous = time;
      satellite.current?.setAttribute('transform', `rotate(${angle.current} 180 170)`);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [orbital.paused, reduced]);
  return <figure className="orbital-figure">
    <div className="orbital-drawing">
      <svg viewBox="0 0 360 340" role="img" aria-label={`Satélite em órbita circular de ${body.name}, altitude ${orbital.altitude.toLocaleString('pt-BR')} km. Representação esquemática.`}>
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 137 + 19) % 350} cy={(i * 71 + 9) % 330} r={i % 4 === 0 ? 1.3 : .7} className="star"/>)}
        <circle className="orbital-path" cx="180" cy="170" r={radius}/>
        <line className="altitude-line" x1="180" y1="120" x2="180" y2={170 - radius}/>
        <text className="altitude-text" x="189" y={170 - (radius + 50) / 2}>{orbital.altitude.toLocaleString('pt-BR')} km</text>
        <g ref={satellite} transform="rotate(0 180 170)">
          <g className="satellite" transform={`translate(${180 + radius} 170)`}>
            <path d="M-20-6H-8V6H-20ZM8-6H20V6H8Z" className="satellite-panels"/>
            <path d="M-5-9H5V9H-5Z" className="satellite-core"/>
            <path d="M0-9V-16M-3-16H3M-14-6V6M14-6V6"/>
          </g>
        </g>
      </svg>
      <div className="orbital-planet"><Planet body={orbital.body}/></div>
      <span className="orbital-body-label">{body.name}</span>
    </div>
    <figcaption>Dimensões e velocidade da animação esquemáticas, sem escala física real.</figcaption>
    {!preview && <div className="orbital-animation-controls">
      <Button variant="outline" size="icon" disabled={reduced} title={orbital.paused ? 'Retomar animação' : 'Pausar animação'} aria-label={orbital.paused ? 'Retomar animação' : 'Pausar animação'} onClick={() => updateOrbital({ paused: !orbital.paused })}>{orbital.paused ? <Play/> : <Pause/>}</Button>
      <Button variant="outline" size="icon" title="Reiniciar animação" aria-label="Reiniciar animação" onClick={() => updateOrbital({ animationKey: orbital.animationKey + 1 })}><RotateCcw/></Button>
      <span role="status">{reduced ? 'Movimento reduzido ativado' : orbital.paused ? 'Animação pausada' : 'Satélite em movimento'}</span>
    </div>}
  </figure>;
}