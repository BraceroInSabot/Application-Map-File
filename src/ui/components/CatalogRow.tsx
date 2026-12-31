import { Icon } from './Icon';
import { useState } from 'react';
import type { CatalogItem } from '../../domain/catalogItem';

interface CatalogRowProps {
  item: CatalogItem;
  onEdit: () => void;
  onRemove: () => void;
}

export function CatalogRow({ item, onEdit, onRemove }: CatalogRowProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <li className="catalog-row">
      <div className="catalog-name">
        <span>{item.name}</span>
        {item.isDefault && <span className="default-mark">Padrão</span>}
      </div>
      {isConfirming ? (
        <div role="group" aria-label={`Confirmar exclusão de ${item.name}`}>
          <p>Excluir este cadastro? Fichas já salvas não mudam.</p>
          <div className="row-actions">
            <button type="button" className="button-danger" onClick={onRemove}>
              <Icon name="trash" />
              Confirmar exclusão
            </button>
            <button type="button" className="button-secondary" onClick={() => setIsConfirming(false)}>
              <Icon name="close" />
              Manter
            </button>
          </div>
        </div>
      ) : (
        <div className="row-actions">
          <button type="button" className="button-secondary" onClick={onEdit} aria-label={`Editar ${item.name}`}>
            <Icon name="edit" />
            Editar
          </button>
          <button
            type="button"
            className="button-secondary"
            onClick={() => setIsConfirming(true)}
            aria-label={`Excluir ${item.name}`}
          >
            <Icon name="trash" />
            Excluir
          </button>
        </div>
      )}
    </li>
  );
}
