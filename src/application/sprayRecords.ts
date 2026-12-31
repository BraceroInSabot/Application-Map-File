import type { ApplicationInput } from '../domain/application';
import type { SprayRecord } from '../domain/sprayRecord';

/** A product being typed, saved with the record so that closing the app does not erase it. */
export interface UnsavedProduct {
  route: string;
  input: ApplicationInput;
}

export interface SavedRecord {
  record: SprayRecord;
  unsavedProduct: UnsavedProduct | null;
}

export interface SprayRecordRepository {
  list(): Promise<SavedRecord[]>;
  save(saved: SavedRecord): Promise<void>;
}

/** Records without a start date come first, then the most recent periods. */
function byPeriod({ record: a }: SavedRecord, { record: b }: SavedRecord): number {
  if (!a.startDate || !b.startDate) return Number(Boolean(a.startDate)) - Number(Boolean(b.startDate));
  return b.startDate.localeCompare(a.startDate);
}

export function createSprayRecords(repository: SprayRecordRepository) {
  return {
    list: async () => (await repository.list()).sort(byPeriod),
    save: (saved: SavedRecord) => repository.save(saved),
  };
}

export type SprayRecords = ReturnType<typeof createSprayRecords>;

/** Unique without `crypto.randomUUID`, which needs HTTPS. */
export const createRecordId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
