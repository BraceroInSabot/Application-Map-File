import { useState } from 'react';
import { findOutOfPeriod, findPendencies } from '../../domain/finalization';
import type { SprayRecord } from '../../domain/sprayRecord';
import { ProductDetails } from '../components/ProductDetails';
import { ScreenHeader } from '../components/ScreenHeader';
import { periodMessage } from '../periodMessage';
import { ACTIVATION_OPTIONS, formatPeriod, PENDENCIES, STATUS_LABELS } from '../recordLabels';
import { ROUTES } from '../routes';

interface ReviewScreenProps {
  record: SprayRecord;
  onFinalize: () => void;
  onFix: (fieldId: string | null) => void;
}

/** T06: summary, pending items and finalization (US-05). */
export function ReviewScreen({ record, onFinalize, onFix }: ReviewScreenProps) {
  const [hasTried, setHasTried] = useState(false);
  const pendencies = findPendencies(record);
  const outOfPeriod = findOutOfPeriod(record);
  const isFinalized = record.status === 'finalized';
  const activation = ACTIVATION_OPTIONS.filter(({ field }) => record[field]).map(({ label }) => label);

  const summary = [
    ['Produtor', record.producer ?? 'Não informado'],
    ['Propriedade', record.property ?? 'Não informada'],
    ['Produção', record.crop ?? 'Não informada'],
    ['Operador', record.operator ?? 'Não informado'],
    ['Período', formatPeriod(record)],
    ['Acionamento', activation.join(', ') || 'Não informado'],
    ['Pragas / doenças / alvos', record.targets ?? 'Não informado'],
  ];

  return (
    <div className="screen">
      <ScreenHeader title="Revisão" backHref={ROUTES.products} />

      <main className="screen-content fields">
        <p role="status">Situação: {STATUS_LABELS[record.status]}</p>
        {isFinalized && <p>Se alterar algum dado, a ficha volta a ser rascunho.</p>}

        {hasTried && pendencies.length > 0 && (
          <div className="pendencies" role="alert">
            <h2>Falta preencher</h2>
            <ul>
              {pendencies.map((pendency) => {
                const { message, route, fieldId } = PENDENCIES[pendency];
                return (
                  <li key={pendency}>
                    <a href={route} onClick={() => onFix(fieldId ?? null)}>
                      {message}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {outOfPeriod.length > 0 && (
          <div className="warning">
            <h2>Atenção</h2>
            <ul>
              {outOfPeriod.map((item) => (
                <li key={item.id}>
                  {item.commercialName}: data fora do período. {periodMessage(record)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="summary">
          {summary.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section>
          <h2>Produtos</h2>
          {record.applications.length === 0 && <p>Nenhum produto adicionado.</p>}
          <ul className="catalog-list">
            {record.applications.map((item) => (
              <li key={item.id} className="catalog-row product">
                <ProductDetails item={item} />
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="screen-actions">
        {isFinalized ? (
          <>
            <a className="button-primary" href={ROUTES.pdf}>
              Gerar PDF
            </a>
            <a className="button-secondary" href={ROUTES.record}>
              Editar ficha
            </a>
            <a className="text-button" href={ROUTES.home}>
              Ir para o início
            </a>
          </>
        ) : (
          <button
            type="button"
            className="button-primary"
            onClick={() => {
              setHasTried(true);
              if (pendencies.length === 0) onFinalize();
            }}
          >
            Finalizar
          </button>
        )}
      </footer>
    </div>
  );
}
