import { Icon } from '../components/Icon';
import { useState } from 'react';
import type { Catalog } from '../../application/catalog';
import { CATALOG_TYPES, type CatalogItem, type CatalogType } from '../../domain/catalogItem';
import { CATALOG_ICONS, CATALOG_LABELS } from '../catalogLabels';
import { CatalogForm } from '../components/CatalogForm';
import { CatalogRow } from '../components/CatalogRow';
import { ScreenHeader } from '../components/ScreenHeader';
import { useCatalogItems } from '../hooks/useCatalogItems';
import { ROUTES } from '../routes';

/** T02: the values that repeat between records (US-01). */
export function CatalogScreen({ catalog }: { catalog: Catalog }) {
  const [type, setType] = useState<CatalogType>('producer');

  return (
    <div className="screen">
      <ScreenHeader title="Cadastros" backHref={ROUTES.home} />

      <nav className="type-picker" aria-label="Tipo de cadastro">
        {CATALOG_TYPES.map((option) => (
          <button key={option} type="button" aria-pressed={option === type} onClick={() => setType(option)}>
            <Icon name={CATALOG_ICONS[option]} />
            {CATALOG_LABELS[option].title}
          </button>
        ))}
      </nav>

      {/* The key discards the list and any open form when the type changes. */}
      <CatalogSection key={type} catalog={catalog} type={type} />
    </div>
  );
}

function CatalogSection({ catalog, type }: { catalog: Catalog; type: CatalogType }) {
  const { items, hasFailed, reload } = useCatalogItems(catalog, type);
  // `null`: list; `'new'`: blank form; an item: editing that item.
  const [editing, setEditing] = useState<CatalogItem | 'new' | null>(null);
  const { noun, empty } = CATALOG_LABELS[type];

  async function remove(id: number) {
    await catalog.remove(id);
    await reload();
  }

  if (editing) {
    const current = editing === 'new' ? undefined : editing;
    return (
      <main className="screen-content">
        <CatalogForm
          noun={noun}
          initialName={current?.name}
          initialIsDefault={current?.isDefault}
          onCancel={() => setEditing(null)}
          onSave={async (values) => {
            const result = await catalog.save({ ...values, type, id: current?.id });
            if (result.saved) {
              await reload();
              setEditing(null);
            }
            return result;
          }}
        />
      </main>
    );
  }

  return (
    <>
      <main className="screen-content">
        {hasFailed && (
          <p className="form-error" role="alert">
            Não foi possível ler os cadastros. Feche e abra o app.
          </p>
        )}
        {items?.length === 0 && <p>{empty}</p>}
        <ul className="catalog-list">
          {items?.map((item) => (
            <CatalogRow
              key={item.id}
              item={item}
              onEdit={() => setEditing(item)}
              onRemove={() => void remove(item.id)}
            />
          ))}
        </ul>
      </main>
      <footer className="screen-actions">
        <button type="button" className="button-primary" onClick={() => setEditing('new')}>
          <Icon name="plus" />
          Adicionar {noun}
        </button>
      </footer>
    </>
  );
}
