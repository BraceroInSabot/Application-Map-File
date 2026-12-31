import { useState } from 'react';
import type { Catalog } from '../application/catalog';
import type { ProductSuggestions } from '../application/productSuggestions';
import { useHashRoute } from './hooks/useHashRoute';
import { ROUTES } from './routes';
import { CatalogScreen } from './screens/CatalogScreen';
import { HomeScreen } from './screens/HomeScreen';
import { EMPTY_SESSION, RecordFlow, type RecordSession } from './screens/RecordFlow';

interface AppProps {
  catalog: Catalog;
  products: ProductSuggestions;
}

export function App({ catalog, products }: AppProps) {
  const route = useHashRoute();
  // Kept in memory until US-05 saves drafts on the device.
  const [session, setSession] = useState<RecordSession>(EMPTY_SESSION);

  if (route === ROUTES.catalogs) return <CatalogScreen catalog={catalog} />;
  if (route.startsWith(ROUTES.record)) {
    return (
      <RecordFlow
        catalog={catalog}
        products={products}
        route={route}
        session={session}
        onSessionChange={setSession}
      />
    );
  }
  return <HomeScreen hasDraft={session.draft !== null} onNewRecord={() => setSession(EMPTY_SESSION)} />;
}
