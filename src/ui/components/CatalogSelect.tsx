import { Icon } from './Icon';
import { useState } from 'react';
import type { Catalog } from '../../application/catalog';
import type { CatalogType } from '../../domain/catalogItem';
import { CATALOG_ICONS, CATALOG_LABELS } from '../catalogLabels';
import { useCatalogItems } from '../hooks/useCatalogItems';
import { CatalogForm } from './CatalogForm';

interface CatalogSelectProps {
  catalog: Catalog;
  type: CatalogType;
  value: string | null;
  isOptional?: boolean;
  onChange: (name: string | null) => void;
}

/** Picks a catalog name for a record, or registers a new one without leaving it. */
export function CatalogSelect({ catalog, type, value, isOptional, onChange }: CatalogSelectProps) {
  const { items, hasFailed, reload } = useCatalogItems(catalog, type);
  const [isAdding, setIsAdding] = useState(false);
  const { title, noun } = CATALOG_LABELS[type];
  const id = `record-${type}`;

  if (isAdding) {
    return (
      <CatalogForm
        noun={noun}
        onCancel={() => setIsAdding(false)}
        onSave={async (values) => {
          const result = await catalog.save({ ...values, type });
          if (result.saved) {
            await reload();
            onChange(values.name.trim());
            setIsAdding(false);
          }
          return result;
        }}
      />
    );
  }

  const names = items?.map((item) => item.name) ?? [];
  // The record keeps its copy even if the catalog no longer has that name.
  if (value && !names.includes(value)) names.unshift(value);

  return (
    <div className="field">
      <label htmlFor={id}>
        <Icon name={CATALOG_ICONS[type]} />
        {isOptional ? `${title} (opcional)` : title}
      </label>
      <div className="field-row">
        <select id={id} value={value ?? ''} onChange={(event) => onChange(event.target.value || null)}>
          <option value="">{isOptional ? 'Nenhum' : 'Selecione'}</option>
          {names.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="button-secondary"
          onClick={() => setIsAdding(true)}
          aria-label={`Cadastrar ${noun}`}
        >
          <Icon name="plus" />
          Cadastrar
        </button>
      </div>
      {hasFailed && (
        <p className="form-error" role="alert">
          Não foi possível ler os cadastros. Feche e abra o app.
        </p>
      )}
    </div>
  );
}
