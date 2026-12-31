import { EmptyHistory } from '../components/EmptyHistory';

/** T01: history and entry points. The actions are enabled by US-01 and US-02. */
export function HomeScreen() {
  return (
    <div className="home">
      <header className="home-header">
        <h1>Fichas de pulverização</h1>
      </header>

      <main className="home-content">
        <EmptyHistory />
      </main>

      <footer className="home-actions">
        <p id="actions-hint">Cadastros e novas fichas ainda não estão disponíveis.</p>
        <button type="button" className="button-primary" disabled aria-describedby="actions-hint">
          Nova ficha
        </button>
        <button type="button" className="button-secondary" disabled aria-describedby="actions-hint">
          Cadastros
        </button>
      </footer>
    </div>
  );
}
