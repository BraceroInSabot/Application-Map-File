import { describe, expect, it } from 'vitest';
import { formatDate } from './formatDate';
import { EMPTY_DRAFT, isPeriodValid } from './sprayRecord';

describe('isPeriodValid', () => {
  it.each([
    ['2026-01-31', '2026-01-01', false],
    ['2026-01-31', '2026-01-31', true],
    ['2026-01-31', '2026-02-01', true],
    ['2026-01-31', null, true],
  ])('start %s, end %s is valid: %s', (startDate, endDate, expected) => {
    expect(isPeriodValid({ ...EMPTY_DRAFT, startDate, endDate })).toBe(expected);
  });
});

describe('formatDate', () => {
  it('shows dd/mm/yyyy', () => {
    expect(formatDate('2026-01-31')).toBe('31/01/2026');
  });
});
