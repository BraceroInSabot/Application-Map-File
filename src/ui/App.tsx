import { useState } from 'react';
import type { Catalog } from '../application/catalog';
import type { SprayRecordDraft } from '../domain/sprayRecord';
import { useHashRoute } from './hooks/useHashRoute';
import { ROUTES } from './routes';
import { CatalogScreen } from './screens/CatalogScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RecordFlow } from './screens/RecordFlow';

export function App({ catalog }: { catalog: Catalog }) {
  const route = useHashRoute();
  // Kept in memory until US-05 saves drafts on the device.
  const [draft, setDraft] = useState<SprayRecordDraft | null>(null);

  if (route === ROUTES.catalogs) return <CatalogScreen catalog={catalog} />;
  if (route === ROUTES.record || route === ROUTES.products) {
    return <RecordFlow catalog={catalog} route={route} draft={draft} onDraftChange={setDraft} />;
  }
  return <HomeScreen hasDraft={draft !== null} onNewRecord={() => setDraft(null)} />;
}
