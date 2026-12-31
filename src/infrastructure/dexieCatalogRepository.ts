import type { CatalogRepository } from '../application/catalog';
import type { AppDatabase } from './database';

export function createDexieCatalogRepository(database: AppDatabase): CatalogRepository {
  const { catalogItems } = database;

  return {
    listByType: (type) => catalogItems.where('type').equals(type).toArray(),

    async save(draft) {
      await database.transaction('rw', catalogItems, async () => {
        if (draft.isDefault) {
          await catalogItems.where('type').equals(draft.type).modify({ isDefault: false });
        }
        await catalogItems.put(draft);
      });
    },

    async remove(id) {
      await catalogItems.delete(id);
    },
  };
}
