import { Icon } from '../components/Icon';
import { useState } from 'react';
import { MAX_APPLICATIONS, type Application } from '../../domain/application';
import { isWithinPeriod, type Period } from '../../domain/sprayRecord';
import { ProductDetails } from '../components/ProductDetails';
import { ScreenHeader } from '../components/ScreenHeader';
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
                <ProductDetails item={item} />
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
                      <Icon name="trash" />
                      Confirmar remoção
                    </button>
                    <button type="button" className="button-secondary" onClick={() => setRemovingId(null)}>
                      <Icon name="close" />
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
                    <Icon name="edit" />
                    Editar
                  </a>
                  <button
                    type="button"
                    className="button-secondary"
                    onClick={() => setRemovingId(item.id)}
                    aria-label={`Remover ${item.commercialName}`}
                  >
                    <Icon name="trash" />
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
          <Icon name="plus" />
          Adicionar produto
        </button>
        <a className="button-secondary" href={ROUTES.review}>
          <Icon name="review" />
          Revisar ficha
        </a>
      </footer>
    </div>
  );
}
