import { useCallback, useEffect, useState } from 'react';
import type { BackupService } from '../application/backupService';
import type { Catalog } from '../application/catalog';
import type { ProductSuggestions } from '../application/productSuggestions';
import type { SheetExport } from '../application/sheetExport';
import type { SprayRecords } from '../application/sprayRecords';
import { useHashRoute } from './hooks/useHashRoute';
import { ROUTES } from './routes';
import { BackupScreen } from './screens/BackupScreen';
import { CatalogScreen } from './screens/CatalogScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RecordFlow } from './screens/RecordFlow';
import { newSession, openSession, type RecordSession } from './session';

interface AppProps {
  catalog: Catalog;
  products: ProductSuggestions;
  records: SprayRecords;
  sheets: SheetExport;
  backup: BackupService;
}

export function App({ catalog, products, records, sheets, backup }: AppProps) {
  const route = useHashRoute();
  const [session, setSession] = useState<RecordSession | null>(null);
  const [hasSaveFailed, setHasSaveFailed] = useState(false);
  const { record, unsavedProduct, isDirty } = session ?? newSession;

  // Every change is saved as it happens (US-05).
  useEffect(() => {
    if (!record || !isDirty) return;
    records
      .save({ record, unsavedProduct })
      .then(() => setHasSaveFailed(false))
      .catch((error) => {
        console.error(error);
        setHasSaveFailed(true);
      });
  }, [records, record, unsavedProduct, isDirty]);

  const changeSession = useCallback(
    (update: (current: RecordSession) => RecordSession) =>
      setSession((current) => current && update(current)),
    [],
  );

  const isRecordRoute = route.startsWith(ROUTES.record);
  // After a reload nothing is open: the saved record is reopened from the home screen.
  const hasNothingToShow = isRecordRoute && session === null;
  useEffect(() => {
    if (hasNothingToShow) window.location.replace(ROUTES.home);
  }, [hasNothingToShow]);

  if (route === ROUTES.catalogs) return <CatalogScreen catalog={catalog} />;
  if (route === ROUTES.backup) {
    return <BackupScreen backup={backup} onRestored={() => setSession(null)} />;
  }
  if (isRecordRoute && session) {
    return (
      <>
        {hasSaveFailed && (
          <p className="save-error" role="alert">
            Não foi possível salvar a ficha. Não feche o app e tente novamente.
          </p>
        )}
        <RecordFlow
          catalog={catalog}
          products={products}
          sheets={sheets}
          route={route}
          session={session}
          onSessionChange={changeSession}
        />
      </>
    );
  }
  return (
    <HomeScreen
      records={records}
      backup={backup}
      onNewRecord={() => setSession(newSession)}
      onOpen={(saved) => setSession(openSession(saved))}
    />
  );
}
