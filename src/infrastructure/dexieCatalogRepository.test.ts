import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabase, type AppDatabase } from './database';
import { createDexieCatalogRepository } from './dexieCatalogRepository';

let database: AppDatabase;

beforeEach(() => {
  database = createDatabase('catalog-test');
});

afterEach(() => database.delete());

describe('Dexie catalog repository', () => {
  it('keeps one default per type and leaves other types alone', async () => {
    const repository = createDexieCatalogRepository(database);

    await repository.save({ type: 'producer', name: 'Ana', isDefault: true });
    await repository.save({ type: 'operator', name: 'Caio', isDefault: true });
    await repository.save({ type: 'producer', name: 'Bruno', isDefault: true });

    const producers = await repository.listByType('producer');
    expect(producers.filter((item) => item.isDefault).map((item) => item.name)).toEqual(['Bruno']);
    expect((await repository.listByType('operator'))[0]?.isDefault).toBe(true);
  });

  it('updates and removes an item', async () => {
    const repository = createDexieCatalogRepository(database);
    await repository.save({ type: 'crop', name: 'Laranja', isDefault: false });
    const [saved] = await repository.listByType('crop');

    await repository.save({ ...saved!, name: 'Limão' });
    expect((await repository.listByType('crop')).map((item) => item.name)).toEqual(['Limão']);

    await repository.remove(saved!.id);
    expect(await repository.listByType('crop')).toEqual([]);
  });
});
