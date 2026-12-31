import { describe, expect, it } from 'vitest';
import { findPendencies } from './finalization';
import { EMPTY_DRAFT } from './sprayRecord';

describe('findPendencies', () => {
  it('lists everything required in a blank record, but not the optional fields', () => {
    expect(findPendencies(EMPTY_DRAFT)).toEqual([
      'producer',
      'property',
      'crop',
      'startDate',
      'endDate',
      'applications',
    ]);
  });
});
