import { useEffect } from 'react';
import type { Catalog } from '../../application/catalog';
import { startSprayRecord } from '../../application/newSprayRecord';
import type { ProductSuggestions } from '../../application/productSuggestions';
import {
  MAX_APPLICATIONS,
  saveApplication,
  type ApplicationInput,
} from '../../domain/application';
import { EMPTY_DRAFT, type SprayRecordDraft } from '../../domain/sprayRecord';
import { ROUTES } from '../routes';
import { ProductFormScreen, toInput } from './ProductFormScreen';
import { ProductsScreen } from './ProductsScreen';
import { RecordHeaderScreen } from './RecordHeaderScreen';

export interface RecordSession {
  draft: SprayRecordDraft | null;
  /** A product being typed, kept so that going back does not erase it. */
  unsavedProduct: { route: string; input: ApplicationInput } | null;
}

export const EMPTY_SESSION: RecordSession = { draft: null, unsavedProduct: null };

interface RecordFlowProps {
  catalog: Catalog;
  products: ProductSuggestions;
  route: string;
  session: RecordSession;
  onSessionChange: (update: (current: RecordSession) => RecordSession) => void;
}

export function RecordFlow({ catalog, products, route, session, onSessionChange }: RecordFlowProps) {
  const { draft, unsavedProduct } = session;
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
        if (!isStale) onSessionChange((current) => ({ ...current, draft: current.draft ?? created }));
      });
    return () => {
      isStale = true;
    };
  }, [catalog, needsDraft, onSessionChange]);

  if (!draft) return null;

  const changeDraft = (changes: Partial<SprayRecordDraft>) =>
    onSessionChange((current) => ({ ...current, draft: { ...(current.draft ?? draft), ...changes } }));

  // The form is opened from the list, so returning there also drops it from the history.
  const goToProducts = () => window.history.back();

  if (route.startsWith(`${ROUTES.products}/`)) {
    const edited = draft.applications.find((item) => route === `${ROUTES.products}/${item.id}`);
    const canAdd = route === ROUTES.newProduct && draft.applications.length < MAX_APPLICATIONS;

    if (edited || canAdd) {
      const input = unsavedProduct?.route === route ? unsavedProduct.input : toInput(edited);
      const discardInput = () => onSessionChange((current) => ({ ...current, unsavedProduct: null }));

      return (
        <ProductFormScreen
          key={route}
          products={products}
          title={edited ? 'Editar produto' : 'Novo produto'}
          input={input}
          period={draft}
          onChange={(changed) =>
            onSessionChange((current) => ({ ...current, unsavedProduct: { route, input: changed } }))
          }
          onSave={(application) => {
            changeDraft({ applications: saveApplication(draft.applications, application, edited?.id) });
            discardInput();
            goToProducts();
          }}
          onCancel={() => {
            discardInput();
            goToProducts();
          }}
        />
      );
    }
  }

  if (route.startsWith(ROUTES.products)) {
    return (
      <ProductsScreen
        applications={draft.applications}
        period={draft}
        onRemove={(id) =>
          changeDraft({ applications: draft.applications.filter((item) => item.id !== id) })
        }
      />
    );
  }

  return <RecordHeaderScreen catalog={catalog} draft={draft} onChange={changeDraft} />;
}
