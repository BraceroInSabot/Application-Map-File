import { EmptyHistory } from '../components/EmptyHistory';

/** T01: history and entry points. New records are enabled by US-02. */
export function HomeScreen() {
  return (
    <div className="screen">
      <header className="screen-header">
        <h1>Fichas de pulverização</h1>
      </header>

      <main className="screen-content">
        <EmptyHistory />
      </main>

      <footer className="screen-actions">
        <p id="actions-hint">Novas fichas ainda não estão disponíveis.</p>
        <button type="button" className="button-primary" disabled aria-describedby="actions-hint">
          Nova ficha
        </button>
        <a className="button-secondary" href="#/cadastros">
          Cadastros
        </a>
      </footer>
    </div>
  );
}
