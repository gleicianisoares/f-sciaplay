// Special relativity time dilation for one ship moving uniformly relative to Earth (inertial frames).
export const BETA_MIN = 0;
export const BETA_MAX = 0.95;
export const BETA_STEP = 0.05;
export const INITIAL_BETA = 0.8;
export const PROPER_TIME_HOURS = 1;
/** γ = 1 / √(1 − β²); β is dimensionless (v/c) and limited to 0 ≤ β ≤ 0,95. */
export function lorentzFactor(beta: number) {
  if (!Number.isFinite(beta) || beta < BETA_MIN || beta > BETA_MAX) throw new RangeError('Velocidade fora da faixa de 0 a 0,95c.');
  return 1 / Math.sqrt(1 - beta * beta);
}
/** Δt = γ · Δτ, in hours. */
export function earthInterval(beta: number, properHours = PROPER_TIME_HOURS) { return lorentzFactor(beta) * properHours; }
export function splitDuration(hours: number) {
  const total = Math.round(hours * 3600);
  return { h: Math.floor(total / 3600), min: Math.floor((total % 3600) / 60), s: total % 60 };
}
export function formatDuration(hours: number) {
  const { h, min, s } = splitDuration(hours);
  const parts = [h > 0 ? `${h} ${h === 1 ? 'hora' : 'horas'}` : '', min > 0 ? `${min} min` : '', s > 0 ? `${s} s` : ''].filter(Boolean);
  return parts.length ? parts.join(' ') : '0 s';
}
/** Snap slider values to the 0,05c grid to avoid floating noise like 0.8500000001. */
export const snapBeta = (value: number) => Math.round(Math.min(BETA_MAX, Math.max(BETA_MIN, value)) / BETA_STEP) * 5 / 100;
export function isCorrectRelativityChallenge(answer: string) { return answer === 'B'; }
export type RelativityState = { step: number; prediction: string; predictionSaved: boolean; beta: number; answer: string; feedback: boolean };
export const INITIAL_RELATIVITY_STATE: RelativityState = { step: 0, prediction: '', predictionSaved: false, beta: INITIAL_BETA, answer: '', feedback: false };
