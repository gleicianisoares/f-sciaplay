import { describe, expect, it } from 'vitest';
import { observedFrequency, pitchChange, SPEED_MAX } from './doppler';
describe('Doppler model', () => {
  it('stationary source keeps 800 Hz', () => { expect(observedFrequency(0, 'aproximando')).toBe(800); expect(observedFrequency(0, 'afastando')).toBe(800); expect(pitchChange(0, 'afastando')).toBe('igual'); });
  it('approaching at 20 m/s gives ≈ 849,5 Hz', () => { expect(observedFrequency(20, 'aproximando')).toBeCloseTo(849.5, 1); expect(pitchChange(20, 'aproximando')).toBe('agudo'); });
  it('moving away at 20 m/s gives ≈ 755,9 Hz', () => { expect(observedFrequency(20, 'afastando')).toBeCloseTo(755.9, 1); expect(pitchChange(20, 'afastando')).toBe('grave'); });
  it('rises while approaching and falls while moving away across the whole range', () => {
    for (let v = 1; v <= SPEED_MAX; v++) {
      expect(observedFrequency(v, 'aproximando')).toBeGreaterThan(observedFrequency(v - 1, 'aproximando'));
      expect(observedFrequency(v, 'afastando')).toBeLessThan(observedFrequency(v - 1, 'afastando'));
      expect(Number.isFinite(observedFrequency(v, 'aproximando'))).toBe(true);
    }
  });
  it('rejects speeds outside 0–60 m/s', () => { expect(() => observedFrequency(61, 'aproximando')).toThrow(RangeError); expect(() => observedFrequency(-1, 'afastando')).toThrow(RangeError); expect(() => observedFrequency(NaN, 'afastando')).toThrow(RangeError); });
});
