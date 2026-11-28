import { describe, expect, it } from 'vitest';
import { analyzeLoop, COASTER_GRAVITY, HEIGHT_MAX, HEIGHT_MIN, INITIAL_HEIGHT, INITIAL_RADIUS, isCorrectCoasterChallenge, minimumHeight, RADIUS_MAX, RADIUS_MIN, speedAtAngle } from './coaster';
describe('Montanha-russa: condição do looping', () => {
  it('uses the briefed ranges, initial values and g', () => { expect([HEIGHT_MIN, HEIGHT_MAX, RADIUS_MIN, RADIUS_MAX, INITIAL_HEIGHT, INITIAL_RADIUS, COASTER_GRAVITY]).toEqual([1, 15, 1, 5, 6, 2, 9.81]); });
  it('caso 1: h 6, r 2 → mínimo 5 m, completa', () => { const r = analyzeLoop(6, 2); expect(r.minimumHeight).toBe(5); expect(r.completes).toBe(true); expect(r.failure).toBe('none'); });
  it('caso 2: h 4, r 2 → mínimo 5 m, não completa', () => { const r = analyzeLoop(4, 2); expect(r.minimumHeight).toBe(5); expect(r.completes).toBe(false); expect(r.failure).toBe('contact'); });
  it('caso 3: h 6, r 3 → mínimo 7,5 m, não completa', () => { const r = analyzeLoop(6, 3); expect(r.minimumHeight).toBe(7.5); expect(r.completes).toBe(false); });
  it('caso 4: h 7,5, r 3 → condição mínima atingida', () => { const r = analyzeLoop(7.5, 3); expect(r.completes).toBe(true); expect(r.atMinimum).toBe(true); expect(r.topSpeedSquared).toBeCloseTo(r.requiredTopSpeedSquared, 9); });
  it('agrees with v² ≥ gr at the top across every slider step', () => {
    for (let h = 1; h <= 15; h += 0.5) for (let r = 1; r <= 5; r += 0.5) {
      const res = analyzeLoop(h, r);
      expect(res.completes).toBe(res.topSpeedSquared >= res.requiredTopSpeedSquared - 1e-9);
      if (!res.completes) { expect(res.endAngle).toBeGreaterThan(0); expect(res.endAngle).toBeLessThan(Math.PI); }
    }
  });
  it('places contact loss where the normal force vanishes', () => {
    const { endAngle } = analyzeLoop(4, 2);
    const v = speedAtAngle(4, 2, endAngle);
    expect(v * v / 2 + COASTER_GRAVITY * Math.cos(endAngle)).toBeCloseTo(0, 9);
  });
  it('stalls below mid-height when h ≤ r', () => { const r = analyzeLoop(1, 2); expect(r.failure).toBe('stall'); expect(speedAtAngle(1, 2, r.endAngle)).toBeCloseTo(0, 6); });
  it('rejects values outside the controls', () => { expect(() => analyzeLoop(0.5, 2)).toThrow(RangeError); expect(() => analyzeLoop(6, 6)).toThrow(RangeError); });
  it('h_min grows with the radius', () => { expect(minimumHeight(4)).toBeGreaterThan(minimumHeight(2)); });
  it('accepts only B in the challenge', () => { expect(isCorrectCoasterChallenge('B')).toBe(true); expect(isCorrectCoasterChallenge('A')).toBe(false); expect(isCorrectCoasterChallenge('C')).toBe(false); });
});
