import { EmptyHistory } from '../components/EmptyHistory';
import { ROUTES } from '../routes';

/** T01: history and entry points. */
interface HomeScreenProps {
  /** A record was started and can be resumed. */
  hasDraft: boolean;
  onNewRecord: () => void;
}

export function HomeScreen({ hasDraft, onNewRecord }: HomeScreenProps) {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Fichas de pulverização</h1>
      </header>

      <main className="screen-content">
        <EmptyHistory />
      </main>

      <footer className="screen-actions">
        {hasDraft && (
          <a className="button-primary" href={ROUTES.record}>
            Continuar ficha
          </a>
        )}
        <a
          className={hasDraft ? 'button-secondary' : 'button-primary'}
          href={ROUTES.record}
          onClick={onNewRecord}
        >
          Nova ficha
        </a>
        <a className="button-secondary" href={ROUTES.catalogs}>
          Cadastros
        </a>
      </footer>
    </div>
  );
}
