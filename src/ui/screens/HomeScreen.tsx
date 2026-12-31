import { EmptyHistory } from '../components/EmptyHistory';
import { ROUTES } from '../routes';

/** T01: history and entry points. */
export function HomeScreen({ onNewRecord }: { onNewRecord: () => void }) {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Fichas de pulverização</h1>
      </header>

      <main className="screen-content">
        <EmptyHistory />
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
