// Idealized loop-the-loop model: frictionless, no air drag, start from rest.
// Heights in m measured from the loop base; g fixed at 9.81 m/s².
export const COASTER_GRAVITY = 9.81;
export const HEIGHT_MIN = 1;
export const HEIGHT_MAX = 15;
export const RADIUS_MIN = 1;
export const RADIUS_MAX = 5;
export const INITIAL_HEIGHT = 6;
export const INITIAL_RADIUS = 2;
const EPSILON = 1e-9;
function validate(height: number, radius: number) {
  if (!Number.isFinite(height) || height < HEIGHT_MIN || height > HEIGHT_MAX) throw new RangeError('Altura fora da faixa de 1 a 15 m.');
  if (!Number.isFinite(radius) || radius < RADIUS_MIN || radius > RADIUS_MAX) throw new RangeError('Raio fora da faixa de 1 a 5 m.');
}
/** h_min = 2,5r, from v² ≥ gr at the top plus energy conservation. */
export function minimumHeight(radius: number) { return 2.5 * radius; }
/** Speed (m/s) at loop angle θ (rad, 0 = base), from mgh = mg·r(1−cosθ) + ½mv². */
export function speedAtAngle(height: number, radius: number, theta: number) {
  return Math.sqrt(Math.max(0, 2 * COASTER_GRAVITY * (height - radius * (1 - Math.cos(theta)))));
}
export type LoopResult = {
  minimumHeight: number; completes: boolean; atMinimum: boolean;
  bottomSpeed: number; topSpeedSquared: number; requiredTopSpeedSquared: number;
  /** none: completes; contact: leaves the track (normal force reaches 0); stall: stops below the loop's mid-height and slides back. */
  failure: 'none' | 'contact' | 'stall';
  /** Angle (rad from the base) where the modelled motion ends on the track; 2π when it completes. */
  endAngle: number;
};
export function analyzeLoop(height: number, radius: number): LoopResult {
  validate(height, radius);
  const hMin = minimumHeight(radius);
  const completes = height >= hMin - EPSILON;
  let failure: LoopResult['failure'] = 'none';
  let endAngle = 2 * Math.PI;
  if (!completes) {
    if (height <= radius + EPSILON) { failure = 'stall'; endAngle = Math.acos(1 - height / radius); }
    // N = m(v²/r + g·cosθ) = 0  →  cosθ = (2 − 2h/r) / 3
    else { failure = 'contact'; endAngle = Math.acos((2 - 2 * height / radius) / 3); }
  }
  return {
    minimumHeight: hMin, completes, atMinimum: Math.abs(height - hMin) < EPSILON, failure, endAngle,
    bottomSpeed: Math.sqrt(2 * COASTER_GRAVITY * height),
    topSpeedSquared: 2 * COASTER_GRAVITY * (height - 2 * radius),
    requiredTopSpeedSquared: COASTER_GRAVITY * radius,
  };
}
export function isCorrectCoasterChallenge(answer: string) { return answer === 'B'; }
export type CoasterState = { step: number; prediction: string; predictionSaved: boolean; height: number; radius: number; answer: string; feedback: boolean };
export const INITIAL_COASTER_STATE: CoasterState = { step: 0, prediction: '', predictionSaved: false, height: INITIAL_HEIGHT, radius: INITIAL_RADIUS, answer: '', feedback: false };
