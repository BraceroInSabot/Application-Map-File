import Dexie, { type EntityTable } from 'dexie';
import type { CatalogItem } from '../domain/catalogItem';

export type AppDatabase = Dexie & {
  catalogItems: EntityTable<CatalogItem, 'id'>;
};

export function createDatabase(name = 'ficha-de-pulverizacao'): AppDatabase {
  const database = new Dexie(name) as AppDatabase;
  // Never edit a released version: add a new one with its migration.
  database.version(1).stores({ catalogItems: '++id, type' });
  return database;
}
