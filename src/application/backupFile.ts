import { DATA_VERSION, isValidData, upgradeData, type AppData } from './dataModel';

const APP_ID = 'ficha-de-pulverizacao';

export interface Backup {
  exportedAt: Date;
  data: AppData;
}

export function serializeBackup({ exportedAt, data }: Backup): string {
  return JSON.stringify(
    { app: APP_ID, formatVersion: DATA_VERSION, exportedAt: exportedAt.toISOString(), data },
    null,
    2,
  );
}

/** `null` for anything that is not a complete backup this version can read. */
export function parseBackup(text: string): Backup | null {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof file !== 'object' || file === null) return null;

  const { app, formatVersion, exportedAt, data } = file as Record<string, unknown>;
  const isReadable =
    app === APP_ID &&
    typeof formatVersion === 'number' &&
    Number.isInteger(formatVersion) &&
    formatVersion >= 1 &&
    formatVersion <= DATA_VERSION;
  if (!isReadable || typeof exportedAt !== 'string' || Number.isNaN(Date.parse(exportedAt))) {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;

  const upgraded = upgradeData(data as Record<string, unknown>);
  return isValidData(upgraded) ? { exportedAt: new Date(exportedAt), data: upgraded } : null;
}

/** ficha-backup-aaaa-mm-dd.json, dated as the user's calendar shows it. */
export function backupFileName(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `ficha-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}
