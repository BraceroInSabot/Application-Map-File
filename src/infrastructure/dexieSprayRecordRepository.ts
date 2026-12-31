import type { SprayRecordRepository } from '../application/sprayRecords';
import type { AppDatabase } from './database';

export function createDexieSprayRecordRepository(database: AppDatabase): SprayRecordRepository {
  return {
    async list() {
      const rows = await database.sprayRecords.toArray();
      return rows.map(({ record, unsavedProduct }) => ({ record, unsavedProduct }));
    },

    async save(saved) {
      await database.sprayRecords.put({ ...saved, id: saved.record.id });
    },
  };
}
