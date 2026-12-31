import { Icon } from '../components/Icon';
import { useEffect, useState } from 'react';
import type { BackupService } from '../../application/backupService';
import type { SavedRecord, SprayRecords } from '../../application/sprayRecords';
import { EmptyHistory } from '../components/EmptyHistory';
import { formatPeriod, STATUS_LABELS } from '../recordLabels';
import { ROUTES } from '../routes';

interface HomeScreenProps {
  records: SprayRecords;
  backup: Pick<BackupService, 'isDue'>;
  onNewRecord: () => void;
  onOpen: (saved: SavedRecord) => void;
}

/** T01: history and entry points. */
export function HomeScreen({ records, backup, onNewRecord, onOpen }: HomeScreenProps) {
  const [history, setHistory] = useState<SavedRecord[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isBackupDue, setIsBackupDue] = useState(false);

  useEffect(() => {
    // A reminder that cannot be checked is not worth an error on screen.
    backup.isDue().then(setIsBackupDue).catch(console.error);
  }, [backup]);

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
        {isBackupDue && (
          <div className="warning" role="status">
            <p>Faz mais de 30 dias sem cópia de segurança.</p>
            <a className="text-button" href={ROUTES.backup}>
              <Icon name="backup" />
              Fazer cópia agora
            </a>
          </div>
        )}
        {history?.length === 0 && <EmptyHistory />}
        <ul className="catalog-list">
          {history?.map((saved) => {
            const { record } = saved;
            return (
              <li key={record.id} className="catalog-row record-card">
                <a
                  className="record-link"
                  href={record.status === 'finalized' ? ROUTES.review : ROUTES.record}
                  onClick={() => onOpen(saved)}
                >
                  <strong>{record.property ?? 'Sem propriedade'}</strong>
                  <span>
                    <Icon name="user" />
                    {record.producer ?? 'Sem produtor'}
                  </span>
                  <span>
                    <Icon name="calendar" />
                    {formatPeriod(record)}
                  </span>
                  <span className={`status status-${record.status}`}>
                    <Icon name={record.status === 'finalized' ? 'check' : 'edit'} />
                    {STATUS_LABELS[record.status]}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </main>

      <footer className="screen-actions">
        <a className="button-primary" href={ROUTES.record} onClick={onNewRecord}>
          <Icon name="plus" />
          Nova ficha
        </a>
        <nav className="menu" aria-label="Menu">
          <a className="button-secondary menu-tile" href={ROUTES.catalogs}>
            <Icon name="list" />
            Cadastros
          </a>
          <a className="button-secondary menu-tile" href={ROUTES.backup}>
            <Icon name="backup" />
            Cópia de segurança
          </a>
        </nav>
      </footer>
    </div>
  );
}
