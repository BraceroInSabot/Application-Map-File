import { useCallback, useEffect, useState } from 'react';
import type { Catalog } from '../../application/catalog';
import type { CatalogItem, CatalogType } from '../../domain/catalogItem';

export function useCatalogItems(catalog: Catalog, type: CatalogType) {
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      setItems(await catalog.list(type));
      setHasFailed(false);
    } catch (error) {
      console.error(error);
      setHasFailed(true);
    }
  }, [catalog, type]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { items, hasFailed, reload };
}
