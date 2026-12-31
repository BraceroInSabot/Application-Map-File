import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeScreen } from './HomeScreen';

describe('HomeScreen', () => {
  it('tells the user there are no records yet', () => {
    render(<HomeScreen />);

    expect(screen.getByRole('heading', { level: 1, name: 'Fichas de pulverização' })).toBeInTheDocument();
    expect(screen.getByText('Nenhuma ficha registrada.')).toBeInTheDocument();
  });

  it('keeps "Nova ficha" disabled until its story is built', () => {
    render(<HomeScreen />);

    expect(screen.getByRole('button', { name: 'Nova ficha' })).toBeDisabled();
  });

  it('links to the catalogs', () => {
    render(<HomeScreen />);

    expect(screen.getByRole('link', { name: 'Cadastros' })).toHaveAttribute('href', '#/cadastros');
  });
});
