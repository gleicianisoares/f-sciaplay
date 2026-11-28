import { describe, expect, it } from 'vitest';
import { bodies, completeActivity, EMPTY_PROGRESS } from './model';
import { ALTITUDE_MAX, ALTITUDE_MIN, INITIAL_ALTITUDE, calculateOrbit, isCorrectOrbitalChallenge, orbitalBodies, visualOrbitRadius } from './orbital';

describe('Missão orbital — modelo circular newtoniano', () => {
  it('uses 100–40,000 km with initial altitude 400 km', () => {
    expect(ALTITUDE_MIN).toBe(100); expect(ALTITUDE_MAX).toBe(40000); expect(INITIAL_ALTITUDE).toBe(400);
  });
  it('preserves the supplied reference parameters and units', () => {
    expect(orbitalBodies).toEqual({ terra: { radius: 6378.137, mu: 398600.4418 }, lua: { radius: 1737.4, mu: 4902.8001 }, marte: { radius: 3389.5, mu: 42828.3752 } });
  });
  it('Earth at 400 km gives approximately 7.67 km/s, 10.85 km/s and 92.6 min', () => {
    const orbit = calculateOrbit('terra', 400);
    expect(orbit.orbitalRadius).toBeCloseTo(6778.137, 3);
    expect(orbit.velocity).toBeCloseTo(7.67, 2);
    // Supplied constants yield 10.84498 km/s, within 0.01 of the brief's approximation.
    expect(Math.abs(orbit.escapeVelocity - 10.85)).toBeLessThan(0.01);
    expect(orbit.period / 60).toBeCloseTo(92.6, 1);
  });
  for (const body of bodies) {
    it(`${body.name}: escape speed is √2 times circular speed`, () => {
      for (const altitude of [100, 400, 20000, 40000]) {
        const orbit = calculateOrbit(body.id, altitude);
        expect(orbit.escapeVelocity / orbit.velocity).toBeCloseTo(Math.SQRT2, 12);
      }
    });
    it(`${body.name}: every allowed altitude produces finite, positive values with decreasing speed and increasing period`, () => {
      let previous = calculateOrbit(body.id, 100);
      let valid = true;
      let decreasing = true;
      let increasing = true;
      for (let altitude = 101; altitude <= 40000; altitude++) {
        const orbit = calculateOrbit(body.id, altitude);
        valid &&= Object.values(orbit).every(value => Number.isFinite(value) && value > 0);
        decreasing &&= orbit.velocity < previous.velocity;
        increasing &&= orbit.period > previous.period;
        previous = orbit;
      }
      expect(valid).toBe(true); expect(decreasing).toBe(true); expect(increasing).toBe(true);
    });
  }
  it('accepts only A: Earth at 400 km needs greater speed than at 20,000 km', () => {
    expect(calculateOrbit('terra', 400).velocity).toBeGreaterThan(calculateOrbit('terra', 20000).velocity);
    expect(isCorrectOrbitalChallenge('A')).toBe(true);
    expect(isCorrectOrbitalChallenge('B')).toBe(false); expect(isCorrectOrbitalChallenge('C')).toBe(false);
  });
  it('rejects invalid altitudes', () => {
    for (const value of [NaN, Infinity, 99, 40001]) expect(() => calculateOrbit('terra', value)).toThrow(RangeError);
  });
  it('adapts the illustrative radius to altitude', () => {
    expect(visualOrbitRadius(40000)).toBeGreaterThan(visualOrbitRadius(100));
  });
  it('keeps the existing award exactly 10 XP without duplicate completions', () => {
    const progress = completeActivity(EMPTY_PROGRESS);
    expect(progress.xp).toBe(10); expect(completeActivity(progress)).toEqual(progress);
  });
});