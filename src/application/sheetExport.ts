import type { SprayRecord } from '../domain/sprayRecord';

export interface SheetExport {
  /** The PDF of a finalized record, generated on the device. */
  createPdf(record: SprayRecord): Promise<File>;
  canShare(file: File): boolean;
  share(file: File): Promise<unknown>;
}
