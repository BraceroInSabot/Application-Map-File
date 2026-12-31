import { useEffect, useState } from 'react';
import type { SavedRecord, SprayRecords } from '../../application/sprayRecords';
import { EmptyHistory } from '../components/EmptyHistory';
import { formatPeriod, STATUS_LABELS } from '../recordLabels';
import { ROUTES } from '../routes';

interface HomeScreenProps {
  records: SprayRecords;
  onNewRecord: () => void;
  onOpen: (saved: SavedRecord) => void;
}

/** T01: history and entry points. */
export function HomeScreen({ records, onNewRecord, onOpen }: HomeScreenProps) {
  const [history, setHistory] = useState<SavedRecord[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    records
      .list()
      .then(setHistory)
      .catch((error) => {
        console.error(error);
        setHasFailed(true);
      });
  }, [records]);

  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Fichas de pulverização</h1>
      </header>

      <main className="screen-content">
        {hasFailed && (
          <p className="form-error" role="alert">
            Não foi possível ler as fichas. Feche e abra o app.
          </p>
        )}
        {history?.length === 0 && <EmptyHistory />}
        <ul className="catalog-list">
          {history?.map((saved) => {
            const { record } = saved;
            return (
              <li key={record.id} className="catalog-row">
                <a
                  className="record-link"
                  href={record.status === 'finalized' ? ROUTES.review : ROUTES.record}
                  onClick={() => onOpen(saved)}
                >
                  <strong>{record.property ?? 'Sem propriedade'}</strong>
                  <span>{record.producer ?? 'Sem produtor'}</span>
                  <span>{formatPeriod(record)}</span>
                  <span className="default-mark">{STATUS_LABELS[record.status]}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </main>

      <footer className="screen-actions">
        <a className="button-primary" href={ROUTES.record} onClick={onNewRecord}>
          Nova ficha
        </a>
        <a className="button-secondary" href={ROUTES.catalogs}>
          Cadastros
        </a>
      </footer>
    </div>
  );
}
