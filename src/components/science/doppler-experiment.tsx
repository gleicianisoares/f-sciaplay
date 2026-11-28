import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Lightbulb, RotateCcw, Siren, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { DOPPLER_ACTIVITY_ID } from '@/lib/science/model';
import { EMITTED_FREQUENCY, isCorrectDopplerChallenge, observedFrequency, pitchChange, PITCH_LABEL, SOUND_SPEED, SPEED_MAX, SPEED_MIN, type Direction } from '@/lib/science/doppler';
import { StageHeading, StageProgress } from './experiment';
import { DopplerScene } from './doppler-scene';
import { useLearning } from './progress-context';

const hz = (value: number) => `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} Hz`;
const PREDICTIONS = ['Fica mais agudo', 'Fica mais grave', 'Permanece igual'];
function DopplerPrediction() {
  const { doppler, updateDoppler } = useLearning();
  return <><StageHeading eyebrow="Antes de experimentar" title="Quando a ambulância se aproxima, o som fica…" description="Você está parado na calçada. A sirene emite sempre o mesmo som. Como você o percebe enquanto a ambulância vem na sua direção?"/><div className="choice-list" role="group" aria-label="Previsão do som">{PREDICTIONS.map((option, i) => <Button key={option} variant="outline" className="choice-button" aria-pressed={doppler.prediction === option} disabled={doppler.predictionSaved} onClick={() => updateDoppler({ prediction: option })}><span className="choice-letter">{String.fromCharCode(65 + i)}</span>{option}</Button>)}</div>{doppler.predictionSaved ? <p className="prediction-saved"><Check size={15}/> Previsão registrada. Vamos investigar!</p> : <Button disabled={!doppler.prediction} onClick={() => updateDoppler({ predictionSaved: true })}>Registrar previsão <Check size={15}/></Button>}</>;
}
function DopplerSimulation() {
  const { doppler, updateDoppler } = useLearning();
  const f = observedFrequency(doppler.speed, doppler.direction);
  const pitch = pitchChange(doppler.speed, doppler.direction);
  const indicators = [
    { label: 'Velocidade da ambulância', value: `${doppler.speed} m/s`, description: `Sempre abaixo do som, ${SOUND_SPEED} m/s.` },
    { label: 'Frequência emitida', value: hz(EMITTED_FREQUENCY), description: 'Fixa: a sirene não muda.' },
    { label: 'Frequência percebida', value: hz(f), description: 'O que chega ao observador parado.' },
    { label: 'Percepção', value: PITCH_LABEL[pitch], description: pitch === 'agudo' ? 'Mais ondas por segundo chegam ao ouvido.' : pitch === 'grave' ? 'Menos ondas por segundo chegam ao ouvido.' : 'Fonte parada: ondas igualmente espaçadas.' },
  ];
  return <><StageHeading eyebrow="Seu laboratório de ondas" title="Mude a velocidade. Mude a direção." simulation/>
    <div className="body-selector" role="group" aria-label="Direção da ambulância">{([['aproximando', 'Aproximando-se'], ['afastando', 'Afastando-se']] as [Direction, string][]).map(([id, label]) => <Button key={id} variant="outline" aria-pressed={doppler.direction === id} onClick={() => updateDoppler({ direction: id })}>{label}</Button>)}</div>
    <div className="mass-control orbital-altitude"><div className="mass-label"><label htmlFor="doppler-speed">Velocidade da ambulância</label><strong>{doppler.speed} <span>m/s</span></strong></div><input id="doppler-speed" type="range" min={SPEED_MIN} max={SPEED_MAX} step={1} value={doppler.speed} aria-valuetext={`${doppler.speed} metros por segundo`} onChange={event => updateDoppler({ speed: Number(event.target.value) })}/><div className="range-labels"><span>{SPEED_MIN} m/s</span><span>{SPEED_MAX} m/s</span></div></div>
    <DopplerScene speed={doppler.speed} direction={doppler.direction}/>
    <div className="orbital-results" aria-live="polite" aria-atomic="true">{indicators.map((item, i) => <div className={`orbital-indicator ${i === 3 ? 'coaster-ok' : ''}`} key={item.label}><h4>{item.label}</h4><strong>{item.value}</strong><p>{item.description}</p></div>)}</div>
    <div className="sim-equation"><strong>f = 800 × 343 / (343 {doppler.direction === 'aproximando' ? '−' : '+'} {doppler.speed}) = {hz(f)}</strong></div>
    <p className="orbital-model-note">Modelo idealizado: ar parado, observador em repouso, ambulância em linha reta na direção do observador e sempre mais lenta que o som. Não há áudio: a mudança é mostrada por números e pelo espaçamento das ondas.</p></>;
}
function DopplerUnderstanding() {
  const { doppler } = useLearning();
  const right = doppler.prediction === PREDICTIONS[0];
  return <><StageHeading eyebrow="A ciência por trás da sirene" title="O movimento aperta ou estica as ondas." simulation/><div className="explanation-grid"><div><h3>Frequência · Hz</h3><p>Quantas ondas chegam ao seu ouvido por segundo. Frequência alta soa aguda; baixa soa grave.</p></div><div><h3>Comprimento de onda · m</h3><p>A distância entre duas ondas. À frente da ambulância as ondas ficam mais curtas; atrás, mais longas.</p></div></div><div className="formula-block orbital-formulas"><strong>Aproximação: f' = f · 343 / (343 − v)</strong><strong>Afastamento: f' = f · 343 / (343 + v)</strong><p>Efeito Doppler: a sirene sempre emite 800 Hz, mas como a fonte persegue as próprias ondas, chegam mais ondas por segundo quando ela se aproxima e menos quando se afasta.</p></div><p className="stage-description">{right ? 'Sua previsão se confirmou: a 20 m/s, o som chega como cerca de 849,5 Hz — mais agudo.' : `Você previu “${doppler.prediction}”. Na aproximação a 20 m/s, o som chega com cerca de 849,5 Hz: fica mais agudo.`}</p></>;
}
const OPTIONS = [
  { text: 'Aumenta.', feedback: 'Não é isso. A frequência aumenta na aproximação. Ao se afastar, a ambulância estica as ondas atrás dela, e menos ondas por segundo chegam até você.' },
  { text: 'Diminui.', feedback: 'Isso! Ao se afastar, as ondas ficam mais espaçadas atrás da ambulância. A 20 m/s, os 800 Hz chegam como cerca de 755,9 Hz: um som mais grave.' },
  { text: 'Permanece igual.', feedback: 'Quase: a sirene emite sempre 800 Hz, mas o movimento muda o que você percebe. Afastando-se, as ondas se esticam e a frequência percebida diminui.' },
];
function DopplerChallenge() {
  const { doppler, updateDoppler, completeDoppler, ready, progress } = useLearning();
  // Award after the feedback has actually mounted, never merely on selecting an answer.
  useEffect(() => { if (doppler.feedback && ready) completeDoppler(); }, [doppler.feedback, ready, completeDoppler]);
  const correct = isCorrectDopplerChallenge(doppler.answer);
  const chosen = OPTIONS[doppler.answer.charCodeAt(0) - 65];
  return <><StageHeading eyebrow="Transforme sua descoberta em conhecimento" title="O que acontece com a frequência percebida quando a ambulância se afasta do observador?" simulation/><div className="choice-list" role="group" aria-label="Respostas do desafio do som">{OPTIONS.map((option, i) => { const id = String.fromCharCode(65 + i); return <Button key={id} className="choice-button" variant="outline" aria-pressed={doppler.answer === id} disabled={doppler.feedback} onClick={() => updateDoppler({ answer: id })}><span className="choice-letter">{id}</span>{option.text}</Button>; })}</div>{!doppler.feedback ? <Button disabled={!doppler.answer || !ready} onClick={() => updateDoppler({ feedback: true })}>Verificar resposta <ArrowRight size={15}/></Button> : <div role="status"><div className="science-feedback"><h3>{correct ? <Check size={17}/> : <Lightbulb size={17}/>} {correct ? 'É isso! A frequência diminui.' : 'A alternativa B é a correta: diminui.'}</h3><p>{chosen?.feedback}</p></div><p className="feedback-reward"><Sparkles size={15}/> Experiência concluída · {progress.completed.includes(DOPPLER_ACTIVITY_ID) ? '10 XP registrados na sua jornada' : '+10 XP na sua jornada'}</p></div>}</>;
}
export function DopplerExperiment() {
  const { doppler, updateDoppler, repeatDoppler } = useLearning();
  return <><article className="experiment" aria-label="Experiência: o som em movimento"><header className="experiment-meta"><div className="episode-label"><span className="episode-icon"><Siren size={21}/></span><div><h2>O som em movimento</h2><p>EPISÓDIO 03 <span>·</span> EFEITO DOPPLER</p></div></div><span className="activity-meta"><Clock3 size={13}/> 5 min <span>·</span> +10 XP</span></header><StageProgress step={doppler.step}/><div className={`stage-content ${doppler.step === 0 ? 'discover-stage' : ''}`}>{doppler.step === 0 && <><StageHeading eyebrow="Ondas em movimento" title="Por que o som de uma ambulância parece mudar quando ela passa por nós?" description="A sirene não muda. Então o que muda é a forma como as ondas chegam até você."/><DopplerScene speed={20} direction="aproximando" preview/></>}{doppler.step === 1 && <DopplerPrediction/>}{doppler.step === 2 && <DopplerSimulation/>}{doppler.step === 3 && <DopplerUnderstanding/>}{doppler.step === 4 && <DopplerChallenge/>}</div><footer className="stage-footer"><Dialog><DialogTrigger asChild><Button variant="ghost"><BookOpen size={15}/> Saiba mais</Button></DialogTrigger><DialogContent><DialogTitle>O modelo do efeito Doppler</DialogTitle><DialogDescription>Fonte em movimento, observador parado, ar parado.</DialogDescription><div className="info-body"><h3>As equações</h3><p>Com a fonte se aproximando: f' = f · c / (c − v). Afastando-se: f' = f · c / (c + v). Usamos f = 800 Hz e c = 343 m/s, a velocidade do som no ar a cerca de 20 °C.</p><h3>Por que a velocidade é limitada?</h3><p>Mantemos a ambulância entre 0 e 60 m/s, sempre bem abaixo da velocidade do som, onde as equações valem sem casos especiais.</p><h3>Limites do modelo</h3><p>Não consideramos vento, temperatura variável, reflexões, nem o fato de a ambulância passar ao lado (e não exatamente sobre) o observador. A animação é esquemática e não reproduz som.</p></div></DialogContent></Dialog><div className="footer-controls">{doppler.step > 0 && <Button variant="ghost" size="icon" aria-label="Voltar à etapa anterior" title="Voltar" onClick={() => updateDoppler({ step: doppler.step - 1 })}><ArrowLeft size={15}/></Button>}{doppler.step < 4 ? <Button disabled={doppler.step === 1 && !doppler.predictionSaved} onClick={() => updateDoppler({ step: doppler.step + 1 })}>{doppler.step === 0 ? 'Começar descoberta' : 'Continuar'}<ArrowRight size={15}/></Button> : doppler.feedback && <Button variant="outline" onClick={repeatDoppler}><RotateCcw size={15}/> Repetir experiência</Button>}</div></footer></article><div className="experiment-caption"><span><Siren size={12}/> Episódio 03 · O som em movimento</span><span className="caption-tag"><Sparkles size={11}/> Ondas em movimento</span></div></>;
}
