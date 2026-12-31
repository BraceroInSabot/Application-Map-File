import { CATALOG_TYPES } from '../domain/catalogItem';
import { EMPTY_DRAFT, type SprayRecordDraft } from '../domain/sprayRecord';
import type { Catalog } from './catalog';

/** A new record starts with the default name of each catalog type. */
export async function startSprayRecord(catalog: Catalog): Promise<SprayRecordDraft> {
  const draft = { ...EMPTY_DRAFT };
  await Promise.all(
    CATALOG_TYPES.map(async (type) => {
      const items = await catalog.list(type);
      draft[type] = items.find((item) => item.isDefault)?.name ?? null;
    }),
  );
  return draft;
}
