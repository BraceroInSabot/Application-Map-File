import type { Catalog } from '../application/catalog';
import { useHashRoute } from './hooks/useHashRoute';
import { CatalogScreen } from './screens/CatalogScreen';
import { HomeScreen } from './screens/HomeScreen';

export const CATALOG_ROUTE = '#/cadastros';

export function App({ catalog }: { catalog: Catalog }) {
  const route = useHashRoute();
  return route === CATALOG_ROUTE ? <CatalogScreen catalog={catalog} /> : <HomeScreen />;
}
