import { ScreenHeader } from '../components/ScreenHeader';
import { ROUTES } from '../routes';

/** T04: placeholder until US-03. */
export function ProductsScreen() {
  return (
    <div className="screen">
      <ScreenHeader title="Produtos" backHref={ROUTES.record} />
      <main className="screen-content">
        <p>O registro de produtos ainda não está disponível.</p>
      </main>
    </div>
  );
}
