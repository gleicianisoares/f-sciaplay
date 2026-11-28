import { describe, expect, it } from 'vitest';
import { BETA_MAX, earthInterval, lorentzFactor, snapBeta, splitDuration } from './relativity';
describe('Relativity model', () => {
  it('0c: γ = 1 and Earth interval = 1 h', () => { expect(lorentzFactor(0)).toBe(1); expect(splitDuration(earthInterval(0))).toEqual({ h: 1, min: 0, s: 0 }); });
  it('0,60c: γ = 1,25 and 1 h 15 min', () => { expect(lorentzFactor(0.6)).toBeCloseTo(1.25, 10); expect(splitDuration(earthInterval(0.6))).toEqual({ h: 1, min: 15, s: 0 }); });
  it('0,80c: γ ≈ 1,6667 and 1 h 40 min', () => { expect(lorentzFactor(0.8)).toBeCloseTo(1.6667, 4); expect(splitDuration(earthInterval(0.8))).toEqual({ h: 1, min: 40, s: 0 }); });
  it('0,95c: γ ≈ 3,2026 and ≈ 3 h 12 min 9 s', () => { expect(lorentzFactor(0.95)).toBeCloseTo(3.2026, 4); expect(splitDuration(earthInterval(0.95))).toEqual({ h: 3, min: 12, s: 9 }); });
  it('γ increases toward c and stays finite', () => {
    for (let i = 1; i <= 19; i++) { const b = i * 0.05; expect(lorentzFactor(Math.min(b, BETA_MAX))).toBeGreaterThan(lorentzFactor((i - 1) * 0.05)); expect(Number.isFinite(lorentzFactor(Math.min(b, BETA_MAX)))).toBe(true); }
  });
  it('rejects β ≥ 1, > 0,95, negative or NaN', () => { for (const b of [1, 0.96, -0.1, NaN, Infinity]) expect(() => lorentzFactor(b)).toThrow(RangeError); });
  it('snaps slider values to the 0,05c grid', () => { expect(snapBeta(0.8500000001)).toBe(0.85); expect(snapBeta(0.95)).toBe(0.95); expect(snapBeta(0)).toBe(0); });
});
