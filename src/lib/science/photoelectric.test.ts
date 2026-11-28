import { describe, expect, it } from 'vitest';
import { CUTOFF_HZ, photoelectric, photonEnergy, INITIAL_FREQ, INITIAL_INTENSITY, isCorrectPhotoChallenge } from './photoelectric';
describe('Efeito fotoelétrico (φ = 2,0 eV)', () => {
  it('starts at 6,0 × 10¹⁴ Hz and 50%', () => { expect(INITIAL_FREQ).toBe(6); expect(INITIAL_INTENSITY).toBe(50); });
  it('cut-off frequency ≈ 4,836 × 10¹⁴ Hz', () => { expect(CUTOFF_HZ / 1e14).toBeCloseTo(4.836, 3); });
  it('caso 1: 4,0 × 10¹⁴ Hz at 100% → 1,654 eV, no emission', () => { const r = photoelectric(4, 100); expect(r.energy).toBeCloseTo(1.654, 3); expect(r.emits).toBe(false); expect(r.kmax).toBeNull(); });
  it('caso 2: 6,0 at 50% → 2,481 eV, Kmax 0,481 eV', () => { const r = photoelectric(6, 50); expect(r.energy).toBeCloseTo(2.481, 3); expect(r.kmax).toBeCloseTo(0.481, 3); expect(r.emits).toBe(true); });
  it('caso 3: 8,0 at 50% → 3,309 eV, Kmax 1,309 eV', () => { const r = photoelectric(8, 50); expect(r.energy).toBeCloseTo(3.309, 3); expect(r.kmax).toBeCloseTo(1.309, 3); expect(r.emits).toBe(true); });
  it('caso 4: 8,0 at 0% → no light, no emission', () => { const r = photoelectric(8, 0); expect(r.emits).toBe(false); expect(r.noLight).toBe(true); expect(r.kmax).toBeNull(); });
  it('caso 5: 8,0 at 20% vs 100% → same Kmax, more electrons', () => { const a = photoelectric(8, 20), b = photoelectric(8, 100); expect(a.kmax).toBe(b.kmax); expect(b.relativeEmission).toBeGreaterThan(a.relativeEmission); });
  it('higher frequency gives more energy per photon', () => { expect(photonEnergy(9)).toBeGreaterThan(photonEnergy(5)); });
  it('rejects invalid values instead of returning NaN/Infinity', () => { for (const [f, i] of [[2.9, 50], [10.1, 50], [NaN, 50], [Infinity, 50], [6, -1], [6, 101], [6, NaN]] as const) expect(() => photoelectric(f, i)).toThrow(RangeError); });
  it('accepts only B in the challenge', () => { expect(isCorrectPhotoChallenge('B')).toBe(true); expect(isCorrectPhotoChallenge('A')).toBe(false); expect(isCorrectPhotoChallenge('C')).toBe(false); });
});
