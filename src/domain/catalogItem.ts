export const CATALOG_TYPES = ['producer', 'property', 'crop', 'operator'] as const;

export type CatalogType = (typeof CATALOG_TYPES)[number];

export interface CatalogItem {
  id: number;
  type: CatalogType;
  name: string;
  isDefault: boolean;
}

/** An item being saved; it has no id until it is stored for the first time. */
export type CatalogDraft = Omit<CatalogItem, 'id'> & { id?: number };

export type CatalogNameProblem = 'empty' | 'duplicate';

const comparable = (name: string) => name.trim().normalize('NFC').toLocaleLowerCase('pt-BR');

/** Names are unique within a type, ignoring case and outer spaces. */
export function findNameProblem(
  draft: CatalogDraft,
  sameTypeItems: readonly CatalogItem[],
): CatalogNameProblem | null {
  const name = comparable(draft.name);
  if (!name) return 'empty';

  const isTaken = sameTypeItems.some(
    (item) => item.id !== draft.id && comparable(item.name) === name,
  );
  return isTaken ? 'duplicate' : null;
}
