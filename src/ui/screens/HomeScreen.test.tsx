import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeScreen } from './HomeScreen';

describe('HomeScreen', () => {
  it('tells the user there are no records yet', () => {
    render(<HomeScreen hasDraft={false} onNewRecord={() => {}} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Fichas de pulverização' })).toBeInTheDocument();
    expect(screen.getByText('Nenhuma ficha registrada.')).toBeInTheDocument();
  });

  it('links to a new record', () => {
    render(<HomeScreen hasDraft={false} onNewRecord={() => {}} />);

    expect(screen.getByRole('link', { name: 'Nova ficha' })).toHaveAttribute('href', '#/ficha');
  });

  it('links to the catalogs', () => {
    render(<HomeScreen hasDraft={false} onNewRecord={() => {}} />);

    expect(screen.getByRole('link', { name: 'Cadastros' })).toHaveAttribute('href', '#/cadastros');
  });
});
