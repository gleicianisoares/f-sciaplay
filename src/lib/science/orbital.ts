import type { BodyId } from './model';

// Rounded reference values: NASA/NSSDC Planetary Fact Sheets (Moon and Mars)
// and Earth WGS-84 (equatorial radius and geocentric gravitational constant).
// R in km; mu = GM in km³/s². These reference radii are not terrain heights.
export const orbitalBodies: Record<BodyId, { radius: number; mu: number }> = {
  terra: { radius: 6378.137, mu: 398600.4418 },
  lua: { radius: 1737.4, mu: 4902.8001 },
  marte: { radius: 3389.5, mu: 42828.3752 },
};
export const ALTITUDE_MIN = 100;
export const ALTITUDE_MAX = 40000;
export const INITIAL_ALTITUDE = 400;
// All calculations stay in km, km/s and seconds; presentation converts time.
export function calculateOrbit(body: BodyId, altitude: number) {
  if (!Number.isFinite(altitude) || altitude < ALTITUDE_MIN || altitude > ALTITUDE_MAX) {
    throw new RangeError('Altitude fora da faixa de 100 a 40.000 km.');
  }
  const { radius, mu } = orbitalBodies[body];
  const orbitalRadius = radius + altitude;
  return {
    orbitalRadius,
    velocity: Math.sqrt(mu / orbitalRadius),
    escapeVelocity: Math.sqrt(2 * mu / orbitalRadius),
    period: 2 * Math.PI * Math.sqrt(orbitalRadius ** 3 / mu),
  };
}
export function isCorrectOrbitalChallenge(answer: string) { return answer === 'A'; }
export function formatPeriod(seconds: number) {
  const hours = seconds >= 7200;
  return `${(seconds / (hours ? 3600 : 60)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${hours ? 'h' : 'min'}`;
}
// Schematic logarithmic spacing, deliberately unrelated to physical scale.
export function visualOrbitRadius(altitude: number) {
  return 76 + 66 * Math.log(1 + altitude / 1000) / Math.log(41);
}
export type OrbitalState = {
  step: number; prediction: string; predictionSaved: boolean; altitude: number;
  body: BodyId; answer: string; feedback: boolean; paused: boolean; animationKey: number;
};
export const INITIAL_ORBITAL_STATE: OrbitalState = {
  step: 0, prediction: '', predictionSaved: false, altitude: INITIAL_ALTITUDE,
  body: 'marte', answer: '', feedback: false, paused: false, animationKey: 0,
};