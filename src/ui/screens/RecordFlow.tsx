import { useEffect } from 'react';
import type { Catalog } from '../../application/catalog';
import { startSprayRecord } from '../../application/newSprayRecord';
import type { ProductSuggestions } from '../../application/productSuggestions';
import type { SheetExport } from '../../application/sheetExport';
import { SIGNATURE_TITLES } from '../../application/sheet';
import { createRecordId } from '../../application/sprayRecords';
import { MAX_APPLICATIONS, saveApplication } from '../../domain/application';
import { isSignatureRole } from '../../domain/signature';
import { EMPTY_DRAFT, type SprayRecord, type SprayRecordDraft } from '../../domain/sprayRecord';
import { ROUTES } from '../routes';
import type { RecordSession } from '../session';
import { PdfScreen } from './PdfScreen';
import { ProductFormScreen, toInput } from './ProductFormScreen';
import { ProductsScreen } from './ProductsScreen';
import { RecordHeaderScreen } from './RecordHeaderScreen';
import { ReviewScreen } from './ReviewScreen';
import { SignatureScreen } from './SignatureScreen';

interface RecordFlowProps {
  catalog: Catalog;
  products: ProductSuggestions;
  sheets: SheetExport;
  route: string;
  session: RecordSession;
  onSessionChange: (update: (current: RecordSession) => RecordSession) => void;
}

export function RecordFlow({ catalog, products, sheets, route, session, onSessionChange }: RecordFlowProps) {
  const { record, unsavedProduct, focusFieldId } = session;
  const needsRecord = record === null;

  useEffect(() => {
    if (!needsRecord) return;
    let isStale = false;
    startSprayRecord(catalog)
      .catch((error) => {
        // A blank record is still usable; each field reports its own read failure.
        console.error(error);
        return EMPTY_DRAFT;
      })
      .then((draft) => {
        if (isStale) return;
        const created: SprayRecord = { ...draft, id: createRecordId(), status: 'draft' };
        onSessionChange((current) => ({ ...current, record: current.record ?? created }));
      });
    return () => {
      isStale = true;
    };
  }, [catalog, needsRecord, onSessionChange]);

  if (!record) return null;

  const update = (changes: Partial<RecordSession>) =>
    onSessionChange((current) => ({ ...current, ...changes, isDirty: true }));

  // Changing the data of a record returns it to draft and removes its signatures.
  const changeRecord = (changes: Partial<SprayRecordDraft>) =>
    onSessionChange((current) => ({
      ...current,
      isDirty: true,
      record: { ...(current.record ?? record), ...changes, status: 'draft', signatures: {} },
    }));

  // Forms are opened from the screen they return to, which also drops them from the history.
  const goBack = () => window.history.back();

  if (route.startsWith(`${ROUTES.products}/`)) {
    const edited = record.applications.find((item) => route === `${ROUTES.products}/${item.id}`);
    const canAdd = route === ROUTES.newProduct && record.applications.length < MAX_APPLICATIONS;

    if (edited || canAdd) {
      const input = unsavedProduct?.route === route ? unsavedProduct.input : toInput(edited);

      return (
        <ProductFormScreen
          key={route}
          products={products}
          title={edited ? 'Editar produto' : 'Novo produto'}
          input={input}
          period={record}
          onChange={(changed) => update({ unsavedProduct: { route, input: changed } })}
          onSave={(application) => {
            changeRecord({
              applications: saveApplication(record.applications, application, edited?.id),
            });
            update({ unsavedProduct: null });
            goBack();
          }}
          onCancel={() => {
            update({ unsavedProduct: null });
            goBack();
          }}
        />
      );
    }
  }

  if (route.startsWith(`${ROUTES.signature}/`)) {
    const role = route.slice(ROUTES.signature.length + 1);
    if (isSignatureRole(role)) {
      return (
        <SignatureScreen
          key={role}
          title={SIGNATURE_TITLES[role]}
          // Signing is not a data change: the status and the other signature are kept.
          onConfirm={(signature) => {
            update({
              record: { ...record, signatures: { ...record.signatures, [role]: signature } },
            });
            goBack();
          }}
          onCancel={goBack}
        />
      );
    }
  }

  // Only finalized records generate a PDF (US-08); a draft falls back to the review.
  if (route === ROUTES.pdf && record.status === 'finalized') {
    return <PdfScreen record={record} sheets={sheets} />;
  }

  if (route === ROUTES.review || route === ROUTES.pdf) {
    return (
      <ReviewScreen
        record={record}
        onFinalize={() => update({ record: { ...record, status: 'finalized' } })}
        onFix={(fieldId) => onSessionChange((current) => ({ ...current, focusFieldId: fieldId }))}
      />
    );
  }

  if (route.startsWith(ROUTES.products)) {
    return (
      <ProductsScreen
        applications={record.applications}
        period={record}
        onRemove={(id) =>
          changeRecord({ applications: record.applications.filter((item) => item.id !== id) })
        }
      />
    );
  }

  return (
    <RecordHeaderScreen
      catalog={catalog}
      draft={record}
      focusFieldId={focusFieldId}
      onFocused={() => onSessionChange((current) => ({ ...current, focusFieldId: null }))}
      onChange={changeRecord}
    />
  );
}
