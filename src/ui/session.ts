import type { SavedRecord, UnsavedProduct } from '../application/sprayRecords';
import type { SprayRecord } from '../domain/sprayRecord';

/** The record open on screen. */
export interface RecordSession {
  /** `null` while a new record is being prefilled. */
  record: SprayRecord | null;
  unsavedProduct: UnsavedProduct | null;
  /** Becomes true on the first change, so that untouched new records are not stored. */
  isDirty: boolean;
  /** Field to focus when the header screen opens. */
  focusFieldId: string | null;
}

export const newSession: RecordSession = {
  record: null,
  unsavedProduct: null,
  isDirty: false,
  focusFieldId: null,
};

export const openSession = ({ record, unsavedProduct }: SavedRecord): RecordSession => ({
  ...newSession,
  record,
  unsavedProduct,
});
