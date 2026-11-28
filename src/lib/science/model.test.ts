import { describe, expect, it } from 'vitest';
import { COASTER_ACTIVITY_ID, ACTIVITY_ID, bodies, calculateWeight, completeActivity, EMPTY_PROGRESS, INITIAL_MASS, isCorrectChallenge, MASS_MAX, MASS_MIN, parseProgress } from './model';
describe('Regras da atividade de gravitação', () => {
  it('starts at 60 kg and permits 10 through 120 kg', () => { expect(INITIAL_MASS).toBe(60); expect(MASS_MIN).toBe(10); expect(MASS_MAX).toBe(120); });
  it('uses Earth gravity 9.81 and yields 588.6 N for 60 kg', () => { const body = bodies.find(b => b.id === 'terra'); expect(body?.gravity).toBe(9.81); expect(calculateWeight(60, body?.gravity ?? 0)).toBe(588.6); });
  it('uses Moon gravity 1.62 and yields 97.2 N for 60 kg', () => { const body = bodies.find(b => b.id === 'lua'); expect(body?.gravity).toBe(1.62); expect(calculateWeight(60, body?.gravity ?? 0)).toBe(97.2); });
  it('uses Mars gravity 3.71 and yields 222.6 N for 60 kg', () => { const body = bodies.find(b => b.id === 'marte'); expect(body?.gravity).toBe(3.71); expect(calculateWeight(60, body?.gravity ?? 0)).toBe(222.6); });
  it('updates weight at mass boundaries', () => { expect(calculateWeight(10, 9.81)).toBe(98.1); expect(calculateWeight(120, 3.71)).toBe(445.2); });
  it('accepts B and rejects A for the conceptual challenge', () => { expect(isCorrectChallenge('B')).toBe(true); expect(isCorrectChallenge('A')).toBe(false); });
  it('awards exactly 10 XP on first completion', () => { expect(completeActivity(EMPTY_PROGRESS)).toEqual({ completed: [ACTIVITY_ID], xp: 10 }); });
  it('never duplicates XP or completion on repeat', () => { const first = completeActivity(EMPTY_PROGRESS); expect(completeActivity(first)).toEqual({ completed: [ACTIVITY_ID], xp: 10 }); });
  it('restores a single completion and 10 XP from storage', () => { expect(parseProgress(JSON.stringify(completeActivity(EMPTY_PROGRESS)))).toEqual({ completed: [ACTIVITY_ID], xp: 10 }); expect(parseProgress('invalid')).toEqual(EMPTY_PROGRESS); });
  it('awards the coaster 10 XP once, keeping gravity XP', () => { const both = completeActivity(completeActivity(EMPTY_PROGRESS), COASTER_ACTIVITY_ID); expect(both).toEqual({ completed: [ACTIVITY_ID, COASTER_ACTIVITY_ID], xp: 20 }); expect(completeActivity(both, COASTER_ACTIVITY_ID)).toBe(both); expect(parseProgress(JSON.stringify(both))).toEqual(both); expect(parseProgress(JSON.stringify({ completed: [COASTER_ACTIVITY_ID, 'x'], xp: 999 }))).toEqual({ completed: [COASTER_ACTIVITY_ID], xp: 10 }); });
});
