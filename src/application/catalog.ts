import {
  findNameProblem,
  type CatalogDraft,
  type CatalogItem,
  type CatalogNameProblem,
  type CatalogType,
} from '../domain/catalogItem';

export interface CatalogRepository {
  listByType(type: CatalogType): Promise<CatalogItem[]>;
  /** Stores the item. A default item replaces the previous default of its type. */
  save(draft: CatalogDraft): Promise<void>;
  remove(id: number): Promise<void>;
}

export type SaveResult = { saved: true } | { saved: false; problem: CatalogNameProblem };

export function createCatalog(repository: CatalogRepository) {
  return {
    async list(type: CatalogType): Promise<CatalogItem[]> {
      const items = await repository.listByType(type);
      return items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    },

    async save(draft: CatalogDraft): Promise<SaveResult> {
      const problem = findNameProblem(draft, await repository.listByType(draft.type));
      if (problem) return { saved: false, problem };

      await repository.save({ ...draft, name: draft.name.trim() });
      return { saved: true };
    },

    remove: (id: number) => repository.remove(id),
  };
}

export type Catalog = ReturnType<typeof createCatalog>;
