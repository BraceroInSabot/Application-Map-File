import type { Signatures } from './signature';
import type { Application } from './application';
import type { CatalogType } from './catalogItem';

/**
 * A record being filled in. It holds copies of the catalog names, never references,
 * so later catalog changes do not alter it.
 */
export type SprayRecordDraft = Record<CatalogType, string | null> & {
  /** ISO `yyyy-mm-dd` calendar dates. */
  startDate: string | null;
  endDate: string | null;
  targets: string | null;
  /** Sprayer activation: one side and both sides. */
  isOneSideActive: boolean;
  isBothSidesActive: boolean;
  applications: Application[];
};

export type RecordStatus = 'draft' | 'finalized';

export type SprayRecord = SprayRecordDraft & {
  id: string;
  status: RecordStatus;
  /** Absent in records saved before signatures existed. */
  signatures?: Signatures;
};

export const EMPTY_DRAFT: SprayRecordDraft = {
  producer: null,
  property: null,
  crop: null,
  operator: null,
  startDate: null,
  endDate: null,
  targets: null,
  isOneSideActive: false,
  isBothSidesActive: false,
  applications: [],
};

export type Period = Pick<SprayRecordDraft, 'startDate' | 'endDate'>;

/** Both ends are inclusive. A bound that is not filled in yet does not limit. */
export function isWithinPeriod(date: string, { startDate, endDate }: Period): boolean {
  return (!startDate || date >= startDate) && (!endDate || date <= endDate);
}

/** The end date may equal the start date, but never precede it. */
export function isPeriodValid({ startDate, endDate }: SprayRecordDraft): boolean {
  // ISO dates sort chronologically as plain strings.
  return !startDate || !endDate || endDate >= startDate;
}
