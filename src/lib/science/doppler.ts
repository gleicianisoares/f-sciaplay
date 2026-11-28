// Idealized Doppler model: moving source, observer at rest relative to still air.
export const EMITTED_FREQUENCY = 800;
export const SOUND_SPEED = 343;
export const SPEED_MIN = 0;
export const SPEED_MAX = 60;
export const INITIAL_SPEED = 20;
export type Direction = 'aproximando' | 'afastando';
export type PitchChange = 'agudo' | 'grave' | 'igual';
/** f_obs = f · c / (c ∓ v_fonte): minus when approaching, plus when moving away. */
export function observedFrequency(speed: number, direction: Direction, emitted = EMITTED_FREQUENCY) {
  if (!Number.isFinite(speed) || speed < SPEED_MIN || speed > SPEED_MAX) throw new RangeError('Velocidade fora da faixa de 0 a 60 m/s.');
  return emitted * SOUND_SPEED / (SOUND_SPEED + (direction === 'aproximando' ? -speed : speed));
}
export function pitchChange(speed: number, direction: Direction): PitchChange {
  const f = observedFrequency(speed, direction);
  return Math.abs(f - EMITTED_FREQUENCY) < 1e-9 ? 'igual' : f > EMITTED_FREQUENCY ? 'agudo' : 'grave';
}
export const PITCH_LABEL: Record<PitchChange, string> = { agudo: 'Som mais agudo', grave: 'Som mais grave', igual: 'Sem alteração' };
export function isCorrectDopplerChallenge(answer: string) { return answer === 'B'; }
export type DopplerState = { step: number; prediction: string; predictionSaved: boolean; speed: number; direction: Direction; answer: string; feedback: boolean };
export const INITIAL_DOPPLER_STATE: DopplerState = { step: 0, prediction: '', predictionSaved: false, speed: INITIAL_SPEED, direction: 'aproximando', answer: '', feedback: false };
