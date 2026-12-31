import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { describe, expect, it } from 'vitest';
import { createDatabase } from './database';

describe('database migration', () => {
  it('keeps the version 1 catalogs when upgrading', async () => {
    const old = new Dexie('migration-test');
    old.version(1).stores({ catalogItems: '++id, type' });
    await old.table('catalogItems').add({ type: 'producer', name: 'Ana', isDefault: true });
    old.close();

    const database = createDatabase('migration-test');

    expect(await database.catalogItems.toArray()).toMatchObject([{ name: 'Ana' }]);
    expect(await database.knownProducts.count()).toBe(0);
    await database.delete();
  });

  it('keeps the version 3 records when upgrading', async () => {
    const old = new Dexie('migration-v3-test');
    old.version(3).stores({ catalogItems: '++id, type', knownProducts: 'key', sprayRecords: 'id' });
    await old.table('sprayRecords').add({ id: 'a', record: { id: 'a', status: 'draft' } });
    old.close();

    const database = createDatabase('migration-v3-test');

    expect(await database.sprayRecords.count()).toBe(1);
    expect(await database.deviceState.count()).toBe(0);
    await database.delete();
  });
});
