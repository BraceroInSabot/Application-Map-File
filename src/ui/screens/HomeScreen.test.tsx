import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeScreen } from './HomeScreen';

describe('HomeScreen', () => {
  it('tells the user there are no records yet', () => {
    render(<HomeScreen />);

    expect(screen.getByRole('heading', { level: 1, name: 'Fichas de pulverização' })).toBeInTheDocument();
    expect(screen.getByText('Nenhuma ficha registrada.')).toBeInTheDocument();
  });

  it.each(['Nova ficha', 'Cadastros'])('keeps "%s" disabled until its story is built', (name) => {
    render(<HomeScreen />);

    expect(screen.getByRole('button', { name })).toBeDisabled();
  });
});
