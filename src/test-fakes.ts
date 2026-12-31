import { createBackupService, type FileSharing } from './application/backupService';
import type { SheetExport } from './application/sheetExport';
import type { AppDatabase } from './infrastructure/database';
import { createDexieBackupRepository } from './infrastructure/dexieBackupRepository';

export const fakeSheets = (overrides: Partial<SheetExport> = {}): SheetExport => ({
  createPdf: async () => new File(['%PDF'], 'ficha.pdf', { type: 'application/pdf' }),
  canShare: () => false,
  share: async () => {},
  ...overrides,
});

export const fakeBackup = (
  database: AppDatabase,
  sharing: Partial<FileSharing> = {},
  now?: () => Date,
) =>
  createBackupService(
    createDexieBackupRepository(database),
    { canShare: () => false, share: async () => true, ...sharing },
    now,
  );
