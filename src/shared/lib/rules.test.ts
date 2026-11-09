import { describe, expect, it } from 'vitest';
import { r3DayStatus, r3PeriodValue, r4DayStatus, r9NextMilestone, stepFor } from './rules';

describe('rule mirror', () => {
  it('R3 water example: 0.5 + 0.7 + 0.4 = 1.6 L meets the minimum, not the target', () => {
    const value = r3PeriodValue([0.5, 0.7, 0.4]);
    expect(value).toBe(1.6);
    expect(r3DayStatus(value, 1.5, 2)).toBe('min-met');
    expect(r3DayStatus(2, 1.5, 2)).toBe('goal-met');
    expect(r3DayStatus(0.2, 1.5, 2)).toBe('in-progress');
    expect(r3DayStatus(0, 1.5, 2)).toBe('pending');
  });

  it('R4 clean days and relapses', () => {
    expect(r4DayStatus('clean')).toBe('min-met');
    expect(r4DayStatus('relapse')).toBe('missed');
    expect(r4DayStatus(null)).toBe('pending');
  });

  it('R9 next milestone and stepper steps', () => {
    expect(r9NextMilestone(0)).toBe(7);
    expect(r9NextMilestone(14)).toBe(30);
    expect(r9NextMilestone(400)).toBeNull();
    expect([
      stepFor('liters'),
      stepFor('minutes'),
      stepFor('milliliters'),
      stepFor('times'),
    ]).toEqual([0.25, 5, 250, 1]);
  });
});
