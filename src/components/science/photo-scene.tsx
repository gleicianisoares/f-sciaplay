import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FREQ_MAX, FREQ_MIN, type PhotoResult } from '@/lib/science/photoelectric';

// Schematic only: photon and electron counts are qualitative, never a real emission rate or speed.
const hueFor = (f14: number) => Math.round(0 + ((f14 - FREQ_MIN) / (FREQ_MAX - FREQ_MIN)) * 280); // red → violet
export function PhotoScene({ freq, intensity, result, preview = false }: { freq: number; intensity: number; result: PhotoResult; preview?: boolean }) {
  const [running, setRunning] = useState(false);
  const [cycle, setCycle] = useState(0);
  useEffect(() => { setRunning(!window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  const photons = result.noLight ? 0 : Math.max(1, Math.round(intensity / 100 * 7));
  const electrons = result.emits ? Math.max(1, Math.round(result.relativeEmission * 6)) : 0;
  const color = `hsl(${hueFor(freq)} 90% 62%)`;
  const label = preview ? 'Uma lâmpada lança luz sobre uma placa de metal.' : `${result.noLight ? 'Sem luz incidente.' : `${photons} fótons representados atingem o metal.`} ${result.emits ? `${electrons} elétrons representados saem da superfície.` : 'Nenhum elétron sai do metal.'} Representação esquemática.`;
  return <div className="photo-scene">
    <svg key={cycle} viewBox="0 0 400 170" role="img" aria-label={label} className={running ? 'photo-running' : 'photo-paused'}>
      <rect x="18" y="58" width="44" height="34" rx="6" className="photo-lamp"/><path d="M62 66 l14 -6 v30 l-14 -6z" className="photo-lamp"/>
      <text x="40" y="112" textAnchor="middle" className="rel-label">Fonte de luz</text>
      <rect x="300" y="30" width="22" height="120" rx="3" className="photo-metal"/>
      <text x="311" y="166" textAnchor="middle" className="rel-label">Metal do laboratório</text>
      {Array.from({ length: photons }, (_, i) => <g key={`p${i}`} className="photo-photon" style={{ animationDelay: `${-i * 0.32}s`, ['--py' as string]: `${(i - (photons - 1) / 2) * 12}px` }}><path d="M0 0 q4 -5 8 0 t8 0 t8 0" stroke={color} className="photo-wave" transform={`translate(82 ${75})`}/></g>)}
      {Array.from({ length: electrons }, (_, i) => <g key={`e${i}`} className="photo-electron" style={{ animationDelay: `${-i * 0.38}s`, ['--ey' as string]: `${(i - (electrons - 1) / 2) * 22}px` }}><circle cx="300" cy="90" r="5" className="photo-e"/><text x="300" y="93" textAnchor="middle" className="photo-e-sign">−</text></g>)}
    </svg>
    {!preview && <>
      <div className="photo-freq" aria-hidden="true"><span>Menor frequência</span><div style={{ ['--marker' as string]: `${(freq - FREQ_MIN) / (FREQ_MAX - FREQ_MIN) * 100}%` }}><i/></div><span>Maior frequência</span></div>
      <p className={`photo-verdict ${result.emits ? 'yes' : 'no'}`}>{result.emits ? '✓ Há emissão de elétrons' : '✕ Não há emissão de elétrons'}{result.noLight ? ' — sem luz, não há fótons incidentes.' : !result.emits ? ' — energia de cada fóton insuficiente.' : result.atThreshold ? ' — no limiar, com energia cinética máxima zero.' : ''}</p>
      <div className="rel-scene-controls"><div className="photo-buttons"><Button variant="outline" size="sm" onClick={() => setRunning(true)} disabled={running}><Play size={14}/> Iniciar</Button><Button variant="outline" size="sm" onClick={() => setRunning(false)} disabled={!running}><Pause size={14}/> Pausar</Button><Button variant="outline" size="sm" onClick={() => setCycle(c => c + 1)}><RotateCcw size={14}/> Reiniciar</Button></div><p>Animação esquemática: a quantidade de fótons e elétrons desenhados é qualitativa e não representa a taxa real de emissão nem velocidades microscópicas.</p></div>
    </>}
  </div>;
}
