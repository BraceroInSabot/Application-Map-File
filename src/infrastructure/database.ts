import Dexie, { type EntityTable } from 'dexie';
import type { SavedRecord } from '../application/sprayRecords';
import type { KnownProduct } from '../application/productSuggestions';
import type { CatalogItem } from '../domain/catalogItem';

export type AppDatabase = Dexie & {
  catalogItems: EntityTable<CatalogItem, 'id'>;
  knownProducts: EntityTable<KnownProduct & { key: string }, 'key'>;
  sprayRecords: EntityTable<SavedRecord & { id: string }, 'id'>;
};

export function createDatabase(name = 'ficha-de-pulverizacao'): AppDatabase {
  const database = new Dexie(name) as AppDatabase;
  // Never edit a released version: add a new one with its migration.
  database.version(1).stores({ catalogItems: '++id, type' });
  database.version(2).stores({ knownProducts: 'key' });
  database.version(3).stores({ sprayRecords: 'id' });
  return database;
}
