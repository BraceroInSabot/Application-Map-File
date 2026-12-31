import { useEffect } from 'react';
import type { Catalog } from '../../application/catalog';
import { startSprayRecord } from '../../application/newSprayRecord';
import { EMPTY_DRAFT, type SprayRecordDraft } from '../../domain/sprayRecord';
import { ROUTES } from '../routes';
import { ProductsScreen } from './ProductsScreen';
import { RecordHeaderScreen } from './RecordHeaderScreen';

interface RecordFlowProps {
  catalog: Catalog;
  route: string;
  draft: SprayRecordDraft | null;
  onDraftChange: (update: (current: SprayRecordDraft | null) => SprayRecordDraft) => void;
}

export function RecordFlow({ catalog, route, draft, onDraftChange }: RecordFlowProps) {
  const needsDraft = draft === null;

  useEffect(() => {
    if (!needsDraft) return;
    let isStale = false;
    startSprayRecord(catalog)
      .catch((error) => {
        // A blank record is still usable; each field reports its own read failure.
        console.error(error);
        return EMPTY_DRAFT;
      })
      .then((created) => {
        if (!isStale) onDraftChange((current) => current ?? created);
      });
    return () => {
      isStale = true;
    };
  }, [catalog, needsDraft, onDraftChange]);

  if (!draft) return null;
  if (route === ROUTES.products) return <ProductsScreen />;

  return (
    <RecordHeaderScreen
      catalog={catalog}
      draft={draft}
      onChange={(changes) => onDraftChange((current) => ({ ...(current ?? draft), ...changes }))}
    />
  );
}
