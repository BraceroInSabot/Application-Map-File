import { useState } from 'react';
import { MAX_APPLICATIONS, type Application } from '../../domain/application';
import { formatDate } from '../../domain/formatDate';
import { OPTIONAL_FIELDS } from '../../domain/optionalFields';
import { isWithinPeriod, type Period } from '../../domain/sprayRecord';
import { ScreenHeader } from '../components/ScreenHeader';
import { formatNumber } from '../formatNumber';
import { OPTIONAL_LABELS } from '../optionalLabels';
import { periodMessage } from '../periodMessage';
import { productRoute, ROUTES } from '../routes';

interface ProductsScreenProps {
  applications: Application[];
  period: Period;
  onRemove: (id: number) => void;
}

/** T04: the products applied in the record (US-03). */
export function ProductsScreen({ applications, period, onRemove }: ProductsScreenProps) {
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [showsLimit, setShowsLimit] = useState(false);

  function add() {
    if (applications.length >= MAX_APPLICATIONS) {
      setShowsLimit(true);
      return;
    }
    window.location.hash = ROUTES.newProduct;
  }

  return (
    <div className="screen">
      <ScreenHeader title="Produtos" backHref={ROUTES.record} />

      <main className="screen-content">
        {applications.length === 0 ? (
          <p>Nenhum produto adicionado.</p>
        ) : (
          <p>
            {applications.length} de {MAX_APPLICATIONS} produtos
          </p>
        )}
        <ul className="catalog-list">
          {applications.map((item) => (
            <li key={item.id} className="catalog-row">
              <div className="product">
                <strong>{item.commercialName}</strong>
                <span>{item.activeIngredient}</span>
                <span>
                  Dosagem: {formatNumber(item.dosage)} {item.unit}
                </span>
                <span>Data: {formatDate(item.date)}</span>
                <span>Bombas: {formatNumber(item.tankLoads)}</span>
                {OPTIONAL_FIELDS.map((field) => {
                  const value = item[field];
                  return value === null ? null : (
                    <span key={field}>
                      {OPTIONAL_LABELS[field]}: {typeof value === 'number' ? formatNumber(value) : value}
                    </span>
                  );
                })}
                {/* The period can change after the product was saved. */}
                {!isWithinPeriod(item.date, period) && (
                  <span className="form-error">{periodMessage(period)} Edite o produto.</span>
                )}
              </div>
              {removingId === item.id ? (
                <div role="group" aria-label={`Confirmar remoção de ${item.commercialName}`}>
                  <p>Remover este produto da ficha?</p>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="button-danger"
                      onClick={() => {
                        onRemove(item.id);
                        setShowsLimit(false);
                      }}
                    >
                      Confirmar remoção
                    </button>
                    <button type="button" className="button-secondary" onClick={() => setRemovingId(null)}>
                      Manter
                    </button>
                  </div>
                </div>
              ) : (
                <div className="row-actions">
                  <a
                    className="button-secondary"
                    href={productRoute(item.id)}
                    aria-label={`Editar ${item.commercialName}`}
                  >
                    Editar
                  </a>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => setRemovingId(item.id)}
                    aria-label={`Remover ${item.commercialName}`}
                  >
                    Remover
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>

      <footer className="screen-actions">
        {showsLimit && (
          <p className="form-error" role="alert">
            Cada ficha aceita no máximo {MAX_APPLICATIONS} produtos.
          </p>
        )}
        <button type="button" className="button-primary" onClick={add}>
          Adicionar produto
        </button>
      </footer>
    </div>
  );
}
