import type { BackupRepository, DeviceState } from '../application/backupService';
import type { AppDatabase } from './database';
import { knownProductKey } from './dexieKnownProductRepository';

const STATE_KEY = 'device';

export function createDexieBackupRepository(database: AppDatabase): BackupRepository {
  const { catalogItems, knownProducts, sprayRecords, deviceState } = database;

  const readDeviceState = async (): Promise<DeviceState> => {
    const row = await deviceState.get(STATE_KEY);
    if (!row) return {};
    const { key: _key, ...state } = row;
    return state;
  };

  return {
    read: () =>
      database.transaction('r', [catalogItems, knownProducts, sprayRecords], async () => ({
        catalogItems: await catalogItems.toArray(),
        knownProducts: (await knownProducts.toArray()).map(({ key: _key, ...product }) => product),
        records: (await sprayRecords.toArray()).map(({ id: _id, ...saved }) => saved),
      })),

    replace: (data) =>
      database.transaction('rw', [catalogItems, knownProducts, sprayRecords], async () => {
        await Promise.all([catalogItems.clear(), knownProducts.clear(), sprayRecords.clear()]);
        await catalogItems.bulkAdd(data.catalogItems);
        await knownProducts.bulkAdd(
          data.knownProducts.map((product) => ({ ...product, key: knownProductKey(product) })),
        );
        await sprayRecords.bulkAdd(data.records.map((saved) => ({ ...saved, id: saved.record.id })));
      }),

    readDeviceState,

    saveDeviceState: (changes) =>
      database.transaction('rw', deviceState, async () => {
        await deviceState.put({ ...(await readDeviceState()), ...changes, key: STATE_KEY });
      }),
  };
}
