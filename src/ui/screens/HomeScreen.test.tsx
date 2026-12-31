import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createSprayRecords, type SavedRecord } from '../../application/sprayRecords';
import { EMPTY_DRAFT } from '../../domain/sprayRecord';
import { HomeScreen } from './HomeScreen';

const saved = (id: string, property: string, startDate: string | null): SavedRecord => ({
  record: { ...EMPTY_DRAFT, id, status: 'draft', property, startDate },
  unsavedProduct: null,
});

function renderHome(rows: SavedRecord[] = [], isDue = false) {
  const records = createSprayRecords({ list: async () => [...rows], save: async () => {} });
  render(<HomeScreen records={records} backup={{ isDue: async () => isDue }} onNewRecord={() => {}} onOpen={() => {}} />);
}

describe('HomeScreen', () => {
  it('tells the user there are no records yet', async () => {
    renderHome();

    expect(await screen.findByText('Nenhuma ficha registrada.')).toBeInTheDocument();
  });

  it('lists undated records first, then the most recent periods', async () => {
    renderHome([saved('1', 'Antiga', '2026-01-01'), saved('2', 'Recente', '2026-03-01'), saved('3', 'Sem data', null)]);
    await screen.findByText('Antiga');

    const names = screen.getAllByRole('listitem').map((item) => item.querySelector('strong')?.textContent);

    expect(names).toEqual(['Sem data', 'Recente', 'Antiga']);
  });

  it('reminds the user when a backup is due', async () => {
    renderHome([], true);

    expect(await screen.findByRole('link', { name: 'Fazer cópia agora' })).toHaveAttribute('href', '#/backup');
  });

  it.each([
    ['Nova ficha', '#/ficha'],
    ['Cadastros', '#/cadastros'],
  ])('links "%s" to %s', (name, href) => {
    renderHome();

    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
  });
});
