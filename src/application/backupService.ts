import { DATA_VERSION, upgradeData, type AppData } from './dataModel';
import { backupFileName, parseBackup, serializeBackup, type Backup } from './backupFile';

export const BACKUP_REMINDER_DAYS = 30;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** Facts about this device; they are not part of a backup. */
export interface DeviceState {
  dataVersion?: number;
  firstUsedAt?: string;
  lastExportAt?: string;
}

export interface BackupRepository {
  read(): Promise<AppData>;
  /** Swaps all stored data for `data` in one transaction: either all of it or nothing. */
  replace(data: AppData): Promise<void>;
  readDeviceState(): Promise<DeviceState>;
  saveDeviceState(changes: DeviceState): Promise<void>;
}

export interface FileSharing {
  canShare(file: File): boolean;
  /** Resolves to `false` when the user closes the share sheet. */
  share(file: File): Promise<boolean>;
}

export interface BackupFiles {
  /** The file to keep on the device. */
  file: File;
  /** The file to send to another app, or `null` when this browser cannot share it. */
  shareable: File | null;
}

export function createBackupService(
  repository: BackupRepository,
  sharing: FileSharing,
  now: () => Date = () => new Date(),
) {
  const markExported = () => repository.saveDeviceState({ lastExportAt: now().toISOString() });

  return {
    /** Runs at every startup: brings stored data up to the current model. */
    async start(): Promise<void> {
      const { dataVersion = 0, firstUsedAt } = await repository.readDeviceState();
      if (!firstUsedAt) await repository.saveDeviceState({ firstUsedAt: now().toISOString() });
      if (dataVersion >= DATA_VERSION) return;

      const data = await repository.read();
      await repository.replace(upgradeData({ ...data }) as unknown as AppData);
      await repository.saveDeviceState({ dataVersion: DATA_VERSION });
    },

    async createFiles(): Promise<BackupFiles> {
      const exportedAt = now();
      const text = serializeBackup({ exportedAt, data: await repository.read() });
      const name = backupFileName(exportedAt);
      const file = new File([text], name, { type: 'application/json' });
      // Some browsers, Chrome on Android among them, do not share .json files.
      const asText = new File([text], `${name}.txt`, { type: 'text/plain' });
      const shareable = [file, asText].find((candidate) => sharing.canShare(candidate)) ?? null;
      return { file, shareable };
    },

    markExported,

    async share(file: File): Promise<boolean> {
      const wasShared = await sharing.share(file);
      if (wasShared) await markExported();
      return wasShared;
    },

    parse: parseBackup,

    restore: ({ data }: Backup) => repository.replace(data),

    /** True after 30 days without an export, counted from the first use if none was made. */
    async isDue(): Promise<boolean> {
      const { lastExportAt, firstUsedAt } = await repository.readDeviceState();
      const since = lastExportAt ?? firstUsedAt;
      if (!since || now().getTime() - Date.parse(since) < BACKUP_REMINDER_DAYS * DAY_IN_MS) {
        return false;
      }
      const { records, catalogItems } = await repository.read();
      return records.length > 0 || catalogItems.length > 0;
    },
  };
}

export type BackupService = ReturnType<typeof createBackupService>;
