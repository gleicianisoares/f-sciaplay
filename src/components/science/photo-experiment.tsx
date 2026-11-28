import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Lightbulb, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { PHOTO_ACTIVITY_ID } from '@/lib/science/model';
import { CUTOFF_HZ, FREQ_MAX, FREQ_MIN, FREQ_STEP, INTENSITY_MAX, INTENSITY_MIN, WORK_FUNCTION_EV, isCorrectPhotoChallenge, photoelectric, snapFreq, snapIntensity } from '@/lib/science/photoelectric';
import { StageHeading, StageProgress } from './experiment';
import { PhotoScene } from './photo-scene';
import { useLearning } from './progress-context';

const num = (value: number, digits = 3) => value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const PREDICTIONS = [
  { text: 'A luz conseguirá retirar elétrons.' },
  { text: 'A emissão continuará não ocorrendo se a frequência permanecer abaixo do limite.' },
  { text: 'A energia de cada fóton aumentará.' },
];
function PhotoPrediction() {
  const { photo, updatePhoto } = useLearning();
  return <><StageHeading eyebrow="Antes de experimentar" title="Mais luz resolve?" description="Se aumentarmos bastante a intensidade de uma luz que não consegue retirar elétrons do metal, o que acontecerá?"/><div className="choice-list" role="group" aria-label="Previsão fotoelétrica">{PREDICTIONS.map((option, i) => { const id = String.fromCharCode(65 + i); return <Button key={id} variant="outline" className="choice-button" aria-pressed={photo.prediction === id} disabled={photo.predictionSaved} onClick={() => updatePhoto({ prediction: id })}><span className="choice-letter">{id}</span>{option.text}</Button>; })}</div>{photo.predictionSaved ? <p className="prediction-saved"><Check size={15}/> Previsão registrada. Vamos investigar!</p> : <Button disabled={!photo.prediction} onClick={() => updatePhoto({ predictionSaved: true })}>Registrar previsão <Check size={15}/></Button>}</>;
}
function PhotoSimulation() {
  const { photo, updatePhoto } = useLearning();
  const result = photoelectric(photo.freq, photo.intensity);
  const kmaxText = result.kmax === null ? 'Não aplicável' : `${num(result.kmax)} eV`;
  const indicators = [
    { label: 'Frequência', value: `${num(photo.freq, 1)} × 10¹⁴ Hz`, description: `Limiar: ${num(CUTOFF_HZ / 1e14)} × 10¹⁴ Hz.` },
    { label: 'Intensidade relativa', value: `${photo.intensity}%`, description: photo.intensity === 0 ? 'Luz desligada.' : 'Quantidade de fótons por segundo.' },
    { label: 'Energia de um fóton', value: `${num(result.energy)} eV`, description: 'E = h × f; não depende da intensidade.' },
    { label: 'Energia mínima (φ)', value: `${num(WORK_FUNCTION_EV, 1)} eV`, description: 'Função trabalho do Metal do laboratório.' },
    { label: 'Energia cinética máxima', value: kmaxText, description: result.kmax === null ? 'Nenhum elétron é emitido.' : result.atThreshold ? 'Limiar exato: emissão teoricamente possível, com Kmax zero.' : 'Kmax = hf − φ.' },
    { label: 'Resultado', value: result.emits ? 'Há emissão de elétrons' : 'Não há emissão de elétrons', description: result.noLight ? 'Sem luz incidente.' : result.emits ? 'Mais intensidade, mais elétrons — mesma Kmax.' : 'Energia insuficiente, por mais intensa que seja a luz.' },
  ];
  return <><StageHeading eyebrow="Seu laboratório de luz" title="Ajuste a cor e o brilho. Observe o metal." simulation/>
    <div className="mass-control orbital-altitude"><div className="mass-label"><label htmlFor="photo-freq">Frequência da luz</label><strong>{num(photo.freq, 1)} <span>× 10¹⁴ Hz</span></strong></div><input id="photo-freq" type="range" min={FREQ_MIN} max={FREQ_MAX} step={FREQ_STEP} value={photo.freq} aria-valuetext={`${num(photo.freq, 1)} vezes dez elevado a catorze hertz`} onChange={event => updatePhoto({ freq: snapFreq(Number(event.target.value)) })}/><div className="range-labels"><span>3,0</span><span>10,0 × 10¹⁴ Hz</span></div></div>
    <div className="mass-control orbital-altitude"><div className="mass-label"><label htmlFor="photo-int">Intensidade da luz</label><strong>{photo.intensity} <span>%</span></strong></div><input id="photo-int" type="range" min={INTENSITY_MIN} max={INTENSITY_MAX} step={1} value={photo.intensity} aria-valuetext={`${photo.intensity} por cento`} onChange={event => updatePhoto({ intensity: snapIntensity(Number(event.target.value)) })}/><div className="range-labels"><span>0%</span><span>100%</span></div></div>
    <PhotoScene freq={photo.freq} intensity={photo.intensity} result={result}/>
    <div className="orbital-results" aria-live="polite" aria-atomic="true">{indicators.map((item, i) => <div className={`orbital-indicator ${i === 5 && result.emits ? 'coaster-ok' : ''}`} key={item.label}><h4>{item.label}</h4><strong>{item.value}</strong><p>{item.description}</p></div>)}</div>
    <div className="sim-equation"><strong>{result.kmax === null ? `E = ${num(result.energy)} eV ${result.noLight ? '· sem fótons incidentes' : `< φ = 2,0 eV`}` : `Kmax = hf − φ = ${num(result.energy)} − 2,000 = ${num(result.kmax)} eV`}</strong></div>
    <p className="orbital-model-note">Modelo idealizado com um metal hipotético (φ = 2,0 eV). Não modelamos detalhes reais da superfície, eficiência de emissão nem corrente elétrica.</p></>;
}
function PhotoUnderstanding() {
  const { photo } = useLearning();
  return <><StageHeading eyebrow="A ciência por trás da luz" title="A luz chega em pacotes: os fótons." simulation/><div className="explanation-grid"><div><h3>Frequência · energia de cada fóton</h3><p>Cada fóton carrega uma energia E = h × f. Luz violeta tem frequência maior que a vermelha, então cada fóton violeta é mais energético.</p></div><div><h3>Intensidade · quantidade de fótons</h3><p>Uma luz mais intensa envia mais fótons por segundo, mas cada um continua com a mesma energia. É como jogar mais bolinhas de papel contra um muro: muitas não derrubam o que uma pedra derrubaria.</p></div></div><div className="formula-block orbital-formulas"><strong>E = h × f</strong><strong>f₀ = φ / h ≈ 4,836 × 10¹⁴ Hz</strong><strong>Kmax = hf − φ</strong><p>h = constante de Planck (4,135667696 × 10⁻¹⁵ eV·s); f = frequência; φ = função trabalho, a energia mínima para arrancar um elétron do metal; Kmax = energia cinética máxima do elétron emitido.</p></div><p className="stage-description">Abaixo de f₀, nenhum elétron sai, por mais intensa que seja a luz. Esse resultado, explicado por Einstein em 1905, ajudou a mostrar que a energia da luz é quantizada.</p><p className="stage-description">{photo.prediction === 'B' ? 'Sua previsão se confirmou: sem frequência suficiente, mais intensidade não basta.' : `Você previu a alternativa ${photo.prediction}. O experimento mostra que, abaixo do limite, a emissão continua não ocorrendo — a intensidade não muda a energia de cada fóton.`}</p></>;
}
const OPTIONS = [
  { text: 'A emissão de elétrons começará.', feedback: 'Não é isso. Mais intensidade significa mais fótons, mas cada um ainda tem energia menor que a função trabalho. Nenhum deles sozinho consegue arrancar um elétron.' },
  { text: 'A emissão continuará não ocorrendo.', feedback: 'Isso! Com a mesma frequência, cada fóton tem a mesma energia E = h × f, ainda abaixo de φ. Mais fótons não somam energia para um único elétron neste modelo.' },
  { text: 'Cada fóton ficará mais energético.', feedback: 'Não. A energia de cada fóton depende só da frequência (E = h × f). A intensidade muda quantos fótons chegam, não a energia individual de cada um.' },
];
function PhotoChallenge() {
  const { photo, updatePhoto, completePhoto, ready, progress } = useLearning();
  // Award after the feedback has actually mounted, never merely on selecting an answer.
  useEffect(() => { if (photo.feedback && ready) completePhoto(); }, [photo.feedback, ready, completePhoto]);
  const correct = isCorrectPhotoChallenge(photo.answer);
  const chosen = OPTIONS[photo.answer.charCodeAt(0) - 65];
  return <><StageHeading eyebrow="Transforme sua descoberta em conhecimento" title="Uma luz com frequência abaixo do limite fotoelétrico ilumina um metal. Se aumentarmos sua intensidade sem alterar a frequência, o que acontecerá?" simulation/><div className="choice-list" role="group" aria-label="Respostas do desafio fotoelétrico">{OPTIONS.map((option, i) => { const id = String.fromCharCode(65 + i); return <Button key={id} className="choice-button" variant="outline" aria-pressed={photo.answer === id} disabled={photo.feedback} onClick={() => updatePhoto({ answer: id })}><span className="choice-letter">{id}</span>{option.text}</Button>; })}</div>{!photo.feedback ? <Button disabled={!photo.answer || !ready} onClick={() => updatePhoto({ feedback: true })}>Verificar resposta <ArrowRight size={15}/></Button> : <div role="status"><div className="science-feedback"><h3>{correct ? <Check size={17}/> : <Lightbulb size={17}/>} {correct ? 'É isso! Continua sem emissão.' : 'A alternativa B é a correta: a emissão continua não ocorrendo.'}</h3><p>{chosen?.feedback} A intensidade não altera a energia individual dos fótons quando a frequência permanece constante.</p></div><p className="feedback-reward"><Sparkles size={15}/> Experiência concluída · {progress.completed.includes(PHOTO_ACTIVITY_ID) ? '10 XP registrados na sua jornada' : '+10 XP na sua jornada'}</p></div>}</>;
}
export function PhotoExperiment() {
  const { photo, updatePhoto, repeatPhoto } = useLearning();
  const step = photo.step;
  return <article className="experiment" aria-label="Experiência: quando a luz arranca elétrons"><header className="experiment-meta"><div className="episode-label"><span className="episode-icon"><Zap size={21}/></span><div><h2>Quando a luz arranca elétrons</h2><p>EPISÓDIO 05 <span>·</span> EFEITO FOTOELÉTRICO</p></div></div><span className="activity-meta"><Clock3 size={13}/> 5 min <span>·</span> +10 XP</span></header><StageProgress step={step}/><div className={`stage-content ${step === 0 ? 'discover-stage' : ''}`}>{step === 0 && <><StageHeading eyebrow="Luz e matéria" title="Uma luz muito intensa sempre consegue arrancar elétrons de um metal?" description="Uma lâmpada, uma placa de metal e uma pergunta que intrigou os físicos no início do século XX."/><PhotoScene freq={6} intensity={50} result={photoelectric(6, 50)} preview/></>}{step === 1 && <PhotoPrediction/>}{step === 2 && <PhotoSimulation/>}{step === 3 && <PhotoUnderstanding/>}{step === 4 && <PhotoChallenge/>}</div><footer className="stage-footer"><Dialog><DialogTrigger asChild><Button variant="ghost"><BookOpen size={15}/> Saiba mais</Button></DialogTrigger><DialogContent><DialogTitle>O modelo do efeito fotoelétrico</DialogTitle><DialogDescription>Fótons, frequência e função trabalho.</DialogDescription><div className="info-body"><h3>As equações</h3><p>E = h × f (energia de um fóton); f₀ = φ / h (frequência de corte); Kmax = hf − φ (energia cinética máxima do elétron). Usamos h = 4,135667696 × 10⁻¹⁵ eV·s e φ = 2,0 eV, então f₀ ≈ 4,836 × 10¹⁴ Hz.</p><h3>Intensidade não é energia do fóton</h3><p>A intensidade indica quantos fótons chegam por segundo. Com frequência suficiente, mais intensidade gera mais elétrons, mas Kmax não muda.</p><h3>Simplificações</h3><p>"Metal do laboratório" é hipotético. Não modelamos a superfície real, a eficiência de emissão nem corrente elétrica. A animação é esquemática.</p></div></DialogContent></Dialog><div className="footer-controls">{step > 0 && <Button variant="ghost" size="icon" aria-label="Voltar à etapa anterior" title="Voltar" onClick={() => updatePhoto({ step: step - 1 })}><ArrowLeft size={15}/></Button>}{step < 4 ? <Button disabled={step === 1 && !photo.predictionSaved} onClick={() => updatePhoto({ step: step + 1 })}>{step === 0 ? 'Começar descoberta' : 'Continuar'}<ArrowRight size={15}/></Button> : photo.feedback && <Button variant="outline" onClick={repeatPhoto}><RotateCcw size={15}/> Repetir experiência</Button>}</div></footer></article>;
}
