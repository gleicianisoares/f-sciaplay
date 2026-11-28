// Photoelectric effect for one hypothetical metal (work function 2,0 eV), idealized model.
export const PLANCK_EV_S = 4.135667696e-15;
export const WORK_FUNCTION_EV = 2.0;
export const FREQ_UNIT = 1e14;
export const FREQ_MIN = 3.0;
export const FREQ_MAX = 10.0;
export const FREQ_STEP = 0.1;
export const INITIAL_FREQ = 6.0;
export const INTENSITY_MIN = 0;
export const INTENSITY_MAX = 100;
export const INITIAL_INTENSITY = 50;
/** Cut-off frequency f₀ = φ / h, in Hz (≈ 4,836 × 10¹⁴ Hz). */
export const CUTOFF_HZ = WORK_FUNCTION_EV / PLANCK_EV_S;
function checkFreq(f14: number) { if (!Number.isFinite(f14) || f14 < FREQ_MIN || f14 > FREQ_MAX) throw new RangeError('Frequência fora da faixa de 3,0 a 10,0 × 10¹⁴ Hz.'); }
function checkIntensity(i: number) { if (!Number.isFinite(i) || i < INTENSITY_MIN || i > INTENSITY_MAX) throw new RangeError('Intensidade fora da faixa de 0 a 100%.'); }
/** E = h·f in eV; f given in units of 10¹⁴ Hz. */
export function photonEnergy(f14: number) { checkFreq(f14); return PLANCK_EV_S * f14 * FREQ_UNIT; }
export type PhotoResult = { energy: number; emits: boolean; kmax: number | null; atThreshold: boolean; noLight: boolean; relativeEmission: number };
export function photoelectric(f14: number, intensity: number): PhotoResult {
  checkIntensity(intensity);
  const energy = photonEnergy(f14);
  const diff = energy - WORK_FUNCTION_EV;
  const atThreshold = Math.abs(diff) < 1e-9;
  const enough = diff >= 0 || atThreshold;
  const noLight = intensity === 0;
  const emits = enough && !noLight;
  // Kmax depends only on frequency; intensity only scales the relative number of electrons.
  return { energy, emits, kmax: emits ? Math.max(0, diff) : null, atThreshold, noLight, relativeEmission: emits ? intensity / 100 : 0 };
}
export const snapFreq = (v: number) => Math.round(Math.min(FREQ_MAX, Math.max(FREQ_MIN, v)) * 10) / 10;
export const snapIntensity = (v: number) => Math.round(Math.min(INTENSITY_MAX, Math.max(INTENSITY_MIN, v)));
export function isCorrectPhotoChallenge(answer: string) { return answer === 'B'; }
export type PhotoState = { step: number; prediction: string; predictionSaved: boolean; freq: number; intensity: number; answer: string; feedback: boolean };
export const INITIAL_PHOTO_STATE: PhotoState = { step: 0, prediction: '', predictionSaved: false, freq: INITIAL_FREQ, intensity: INITIAL_INTENSITY, answer: '', feedback: false };
