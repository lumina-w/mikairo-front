/**
 * Rule mirror (frontend architecture: business rules needed offline). Pure
 * functions named after the rule ids of kairo-docs business-rules.md; the
 * server evaluation replaces these estimates after every sync.
 */
import type { HabitStatus } from '@/shared/ui/atoms/status-pill';
import { sumDecimal } from './format';

/** R3: plain positive habit, today's status from its value, minimum and target. */
export function r3DayStatus(
  value: number,
  minimum: number | null,
  target: number | null,
): HabitStatus {
  if (target != null && target > 0 && value >= target) return 'goal-met';
  if (minimum != null && minimum > 0 && value >= minimum) return 'min-met';
  return value > 0 ? 'in-progress' : 'pending';
}

/** R3: the period value is the sum of the live logs, never averaged. */
export function r3PeriodValue(values: readonly number[]): number {
  return sumDecimal(values);
}

/** R4: a negative habit day is clean unless it has a relapse log. */
export function r4DayStatus(negativeStatus: 'clean' | 'relapse' | null): HabitStatus {
  if (negativeStatus === 'relapse') return 'missed';
  if (negativeStatus === 'clean') return 'min-met';
  return 'pending';
}

/** R9: milestone thresholds in days. */
export const R9_THRESHOLDS = [7, 14, 30, 90, 180, 365] as const;

export function r9NextMilestone(streakDays: number): number | null {
  return R9_THRESHOLDS.find((threshold) => threshold > streakDays) ?? null;
}

/** Step of the quantity stepper by unit (design Stepper spec: L 0.25, min 5, h 0.25, times 1). */
export function stepFor(unit: string): number {
  switch (unit) {
    case 'liters':
    case 'hours':
      return 0.25;
    case 'minutes':
      return 5;
    case 'milliliters':
      return 250;
    default:
      return 1;
  }
}
