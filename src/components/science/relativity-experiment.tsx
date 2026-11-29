import { useEffect, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Hourglass, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { RELATIVITY_ACTIVITY_ID } from '@/lib/science/model';
import { BETA_MAX, BETA_MIN, BETA_STEP, PROPER_TIME_HOURS, earthInterval, formatDuration, isCorrectRelativityChallenge, lorentzFactor, snapBeta } from '@/lib/science/relativity';
import { StageHeading, StageProgress } from './experiment';
import { RelativityScene } from './relativity-scene';
import { useLearning } from './progress-context';

const num = (value: number, digits = 4) => value.toLocaleString('pt-BR', { maximumFractionDigits: digits });
const PREDICTIONS = ['Menor', 'Maior', 'Igual'];
function RelativityPrediction() {
  const { relativity, updateRelativity } = useLearning();
  return <><StageHeading eyebrow="Antes de experimentar" title="Uma hora na nave. E na Terra?" description="Se uma nave viajar a uma velocidade muito alta, como será o intervalo medido no referencial da Terra, comparado ao tempo próprio de uma hora registrado na nave?"/><div className="choice-list" role="group" aria-label="Previsão do tempo">{PREDICTIONS.map((option, i) => <Button key={option} variant="outline" className="choice-button" aria-pressed={relativity.prediction === option} disabled={relativity.predictionSaved} onClick={() => updateRelativity({ prediction: option })}><span className="choice-letter">{String.fromCharCode(65 + i)}</span>{option}</Button>)}</div>{relativity.predictionSaved ? <p className="prediction-saved"><Check size={15}/> Previsão registrada. Vamos investigar!</p> : <Button disabled={!relativity.prediction} onClick={() => updateRelativity({ predictionSaved: true })}>Registrar previsão <Check size={15}/></Button>}</>;
}
function RelativitySimulation() {
  const { relativity, updateRelativity } = useLearning();
  const gamma = lorentzFactor(relativity.beta);
  const earth = earthInterval(relativity.beta);
  const percent = Math.round(relativity.beta * 100);
  const indicators = [
    { label: 'Velocidade da nave', value: `${percent}% de c`, description: `β = ${num(relativity.beta, 2)}, sempre abaixo da luz.` },
    { label: 'Tempo próprio na nave', value: formatDuration(PROPER_TIME_HOURS), description: 'Relógio que acompanha os dois eventos.' },
    { label: 'Intervalo na Terra', value: formatDuration(earth), description: 'Entre os mesmos dois eventos.' },
    { label: 'Fator de Lorentz (γ)', value: num(gamma), description: relativity.beta === 0 ? 'Sem movimento relativo: γ = 1.' : 'Cresce quando v se aproxima de c.' },
  ];
  return <><StageHeading eyebrow="Seu laboratório do tempo" title="Acelere a nave. Compare os intervalos." simulation/>
    <div className="mass-control orbital-altitude"><div className="mass-label"><label htmlFor="rel-speed">Velocidade da nave</label><strong>{num(relativity.beta, 2)} <span>c</span></strong></div><input id="rel-speed" type="range" min={BETA_MIN} max={BETA_MAX} step={BETA_STEP} value={relativity.beta} style={{ '--range-fill': `${(relativity.beta - BETA_MIN) / (BETA_MAX - BETA_MIN) * 100}%` } as CSSProperties} aria-valuetext={`${percent} por cento da velocidade da luz`} onChange={event => updateRelativity({ beta: snapBeta(Number(event.target.value)) })}/><div className="range-labels"><span>0c</span><span>0,95c</span></div></div>
    <RelativityScene beta={relativity.beta}/>
    <div className="orbital-results" aria-live="polite" aria-atomic="true">{indicators.map((item, i) => <div className={`orbital-indicator ${i === 2 ? 'coaster-ok' : ''}`} key={item.label}><h4>{item.label}</h4><strong>{item.value}</strong><p>{item.description}</p></div>)}</div>
    <div className="sim-equation"><strong>Δt = γ × Δτ = {num(gamma)} × 1 h = {formatDuration(earth)}</strong></div>
    <p className="orbital-model-note">Modelo idealizado: referenciais inerciais e movimento uniforme. Não simulamos aceleração, frenagem nem retorno à Terra, e a nave na tela não está em escala.</p></>;
}
function RelativityUnderstanding() {
  const { relativity } = useLearning();
  const right = relativity.prediction === PREDICTIONS[1];
  return <><StageHeading eyebrow="A ciência por trás do relógio" title="O intervalo depende do referencial." simulation/><div className="explanation-grid"><div><h3>Tempo próprio · Δτ</h3><p>É o intervalo marcado por um relógio que acompanha os dois eventos — aqui, o relógio da nave, onde os eventos acontecem no mesmo lugar.</p></div><div><h3>Referencial da Terra · Δt</h3><p>Para a Terra, a nave está em movimento uniforme. Nesse referencial inercial, o intervalo entre os mesmos eventos é maior.</p></div></div><div className="formula-block orbital-formulas"><strong><math aria-label="γ igual a 1 dividido pela raiz quadrada de 1 menos β ao quadrado"><mi>γ</mi><mo>=</mo><mfrac><mn>1</mn><msqrt><mrow><mn>1</mn><mo>−</mo><msup><mi>β</mi><mn>2</mn></msup></mrow></msqrt></mfrac></math><span className="formula-label">com <math aria-label="β igual a v dividido por c"><mi>β</mi><mo>=</mo><mfrac><mi>v</mi><mi>c</mi></mfrac></math></span></strong><strong>Δt = γ × Δτ</strong><p>A velocidade da luz no vácuo, c, é a mesma para todos os referenciais inerciais. Quanto mais perto de c, maior o fator de Lorentz. Em velocidades do cotidiano, γ fica tão perto de 1 que o efeito é imperceptível.</p></div><p className="stage-description">{right ? 'Sua previsão se confirmou: a 0,80c, 1 hora na nave corresponde a 1 hora e 40 minutos na Terra.' : `Você previu “${relativity.prediction}”. Para qualquer velocidade diferente de zero, o intervalo na Terra é maior: a 0,80c, 1 hora vira 1 hora e 40 minutos.`}</p><p className="orbital-model-note">Isto não é uma demonstração completa do paradoxo dos gêmeos: comparamos apenas dois eventos, sem viagem de ida e volta.</p></>;
}
const OPTIONS = [
  { text: '40 minutos.', feedback: 'Não é isso. Dividir por γ inverteria o efeito. O tempo próprio é o menor intervalo: na Terra, Δt = γ × 1 h = 1,6667 × 1 h ≈ 1 hora e 40 minutos.' },
  { text: '1 hora e 40 minutos.', feedback: 'Isso! Com β = 0,8, γ = 1/√(1 − 0,64) = 1/0,6 ≈ 1,6667. Então Δt = 1,6667 × 1 h ≈ 1 hora e 40 minutos no referencial da Terra.' },
  { text: '1 hora.', feedback: 'Seria verdade sem movimento relativo. A 80% da luz, γ ≈ 1,6667, então os mesmos eventos ficam separados por cerca de 1 hora e 40 minutos na Terra.' },
];
function RelativityChallenge() {
  const { relativity, updateRelativity, completeRelativity, ready, progress } = useLearning();
  // Award after the feedback has actually mounted, never merely on selecting an answer.
  useEffect(() => { if (relativity.feedback && ready) completeRelativity(); }, [relativity.feedback, ready, completeRelativity]);
  const correct = isCorrectRelativityChallenge(relativity.answer);
  const chosen = OPTIONS[relativity.answer.charCodeAt(0) - 65];
  return <><StageHeading eyebrow="Transforme sua descoberta em conhecimento" title="Uma nave viaja a 80% da velocidade da luz. Se o relógio embarcado registra 1 hora entre dois eventos ocorridos na nave, aproximadamente quanto tempo separa esses mesmos eventos no referencial da Terra?" simulation/><div className="choice-list" role="group" aria-label="Respostas do desafio do tempo">{OPTIONS.map((option, i) => { const id = String.fromCharCode(65 + i); return <Button key={id} className="choice-button" variant="outline" aria-pressed={relativity.answer === id} disabled={relativity.feedback} onClick={() => updateRelativity({ answer: id })}><span className="choice-letter">{id}</span>{option.text}</Button>; })}</div>{!relativity.feedback ? <Button disabled={!relativity.answer || !ready} onClick={() => updateRelativity({ feedback: true })}>Verificar resposta <ArrowRight size={15}/></Button> : <div role="status"><div className="science-feedback"><h3>{correct ? <Check size={17}/> : <Lightbulb size={17}/>} {correct ? 'É isso! Cerca de 1 hora e 40 minutos.' : 'A alternativa B é a correta: 1 hora e 40 minutos.'}</h3><p>{chosen?.feedback}</p></div><p className="feedback-reward"><Sparkles size={15}/> Experiência concluída · {progress.completed.includes(RELATIVITY_ACTIVITY_ID) ? '10 XP registrados na sua jornada' : '+10 XP na sua jornada'}</p></div>}</>;
}
export function RelativityExperiment() {
  const { relativity, updateRelativity, repeatRelativity } = useLearning();
  const step = relativity.step;
  return <><article className="experiment" aria-label="Experiência: uma viagem pelo tempo"><header className="experiment-meta"><div className="episode-label"><span className="episode-icon"><Hourglass size={21}/></span><div><h2>Uma viagem pelo tempo</h2><p>EPISÓDIO 04 <span>·</span> RELATIVIDADE ESPECIAL</p></div></div><span className="activity-meta"><Clock3 size={13}/> 5 min <span>·</span> +10 XP</span></header><StageProgress step={step}/><div className={`stage-content ${step === 0 ? 'discover-stage' : ''}`}>{step === 0 && <><StageHeading eyebrow="Tempo e movimento" title="O tempo passa da mesma maneira para alguém na Terra e para outra pessoa viajando em uma nave espacial?" description="Vamos comparar o mesmo par de eventos visto de dois referenciais."/><RelativityScene beta={0.8} preview/></>}{step === 1 && <RelativityPrediction/>}{step === 2 && <RelativitySimulation/>}{step === 3 && <RelativityUnderstanding/>}{step === 4 && <RelativityChallenge/>}</div><footer className="stage-footer"><Dialog><DialogTrigger asChild><Button variant="ghost"><BookOpen size={15}/> Saiba mais</Button></DialogTrigger><DialogContent><DialogTitle>O modelo da dilatação temporal</DialogTitle><DialogDescription>Relatividade Especial com referenciais inerciais.</DialogDescription><div className="info-body"><h3>As equações</h3><p>β = v/c, γ = 1/√(1 − β²) e Δt = γ × Δτ, com Δτ = 1 hora fixa no relógio da nave.</p><h3>Por que parar em 0,95c?</h3><p>Nenhum corpo com massa alcança a velocidade da luz: em β = 1 a fórmula dividiria por zero. Limitamos a nave a 0,95c.</p><h3>Simplificações</h3><p>Movimento retilíneo e uniforme, sem aceleração, frenagem ou retorno. Não tratamos sincronização de relógios distantes nem o paradoxo dos gêmeos. A animação é esquemática e fora de escala.</p></div></DialogContent></Dialog><div className="footer-controls">{step > 0 && <Button variant="ghost" size="icon" aria-label="Voltar à etapa anterior" title="Voltar" onClick={() => updateRelativity({ step: step - 1 })}><ArrowLeft size={15}/></Button>}{step < 4 ? <Button disabled={step === 1 && !relativity.predictionSaved} onClick={() => updateRelativity({ step: step + 1 })}>{step === 0 ? 'Começar descoberta' : 'Continuar'}<ArrowRight size={15}/></Button> : relativity.feedback && <Button variant="outline" onClick={repeatRelativity}><RotateCcw size={15}/> Repetir experiência</Button>}</div></footer></article></>;
}
