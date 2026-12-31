import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase, type AppDatabase } from '../infrastructure/database';
import { fakeBackup } from '../test-fakes';

let database: AppDatabase;
let today: Date;
const clock = () => today;

beforeEach(async () => {
  today = new Date('2026-01-01T12:00:00Z');
  database = createDatabase('backup-service-test');
  await database.catalogItems.add({ id: 1, type: 'producer', name: 'Ana', isDefault: true });
});

afterEach(() => database.delete());

const service = () => fakeBackup(database, {}, clock);

describe('backup service', () => {
  it('completes stored records at startup without removing any key', async () => {
    const old = { id: 'a', status: 'draft', applications: [], legacyKey: 1 };
    await database.sprayRecords.add({ id: 'a', record: old as never, unsavedProduct: null });

    await service().start();

    const stored = (await database.sprayRecords.get('a'))?.record;
    expect(stored).toMatchObject({ legacyKey: 1, producer: null, signatures: {} });
    expect((await database.deviceState.toArray())[0]?.dataVersion).toBe(1);
  });

  it('keeps the current data when the import fails halfway', async () => {
    const duplicated = { id: 7, type: 'crop' as const, name: 'Laranja', isDefault: false };
    const data = { catalogItems: [duplicated, duplicated], knownProducts: [], records: [] };

    await expect(service().restore({ exportedAt: today, data })).rejects.toThrow();

    expect(await database.catalogItems.toArray()).toMatchObject([{ name: 'Ana' }]);
  });

  it('is due 30 days after the first use, and again 30 days after an export', async () => {
    const backup = service();
    await backup.start();
    today = new Date('2026-01-30T12:00:00Z');
    expect(await backup.isDue()).toBe(false);

    today = new Date('2026-01-31T12:00:00Z');
    expect(await backup.isDue()).toBe(true);

    await backup.markExported();
    expect(await backup.isDue()).toBe(false);
  });

  it('shares a text copy where .json files cannot be shared', async () => {
    const backup = fakeBackup(database, { canShare: (file) => file.type === 'text/plain' }, clock);

    const { file, shareable } = await backup.createFiles();

    expect(file.name).toBe('ficha-backup-2026-01-01.json');
    expect(shareable?.name).toBe('ficha-backup-2026-01-01.json.txt');
  });
});
