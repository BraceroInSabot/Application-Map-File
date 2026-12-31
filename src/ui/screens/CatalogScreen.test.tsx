import 'fake-indexeddb/auto';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCatalog, type Catalog } from '../../application/catalog';
import { createDatabase, type AppDatabase } from '../../infrastructure/database';
import { createDexieCatalogRepository } from '../../infrastructure/dexieCatalogRepository';
import { CatalogScreen } from './CatalogScreen';

let database: AppDatabase;
let catalog: Catalog;

beforeEach(() => {
  database = createDatabase('catalog-screen-test');
  catalog = createCatalog(createDexieCatalogRepository(database));
});

afterEach(() => database.delete());

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const row = async (name: string) => (await screen.findByText(name)).closest('li')!;

async function addProducer(name: string, { isDefault = false } = {}) {
  click('Adicionar produtor');
  fireEvent.change(screen.getByLabelText('Nome do cadastro (produtor)'), { target: { value: name } });
  if (isDefault) fireEvent.click(screen.getByLabelText('Usar como padrão nas novas fichas'));
  click('Salvar');
}

describe('US-01 catalog screen', () => {
  it('scenario 1: lists a saved value under its type', async () => {
    render(<CatalogScreen catalog={catalog} />);

    await addProducer('Ana');

    expect(await screen.findByText('Ana')).toBeInTheDocument();
    click('Propriedade');
    expect(await screen.findByText('Nenhuma propriedade cadastrada.')).toBeInTheDocument();
  });

  it('scenario 2: moves the default to the newly marked value', async () => {
    render(<CatalogScreen catalog={catalog} />);
    await addProducer('Ana', { isDefault: true });
    await screen.findByText('Ana');

    await addProducer('Bruno', { isDefault: true });

    expect(within(await row('Bruno')).getByText('Padrão')).toBeInTheDocument();
    expect(within(await row('Ana')).queryByText('Padrão')).not.toBeInTheDocument();
  });

  it.each([
    ['   ', 'Informe um nome.'],
    [' ana ', 'Já existe um cadastro com esse nome.'],
  ])('scenario 3: does not save "%s" and says why', async (name, message) => {
    render(<CatalogScreen catalog={catalog} />);
    await addProducer('Ana');
    await screen.findByText('Ana');

    await addProducer(name);

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(await catalog.list('producer')).toHaveLength(1);
  });

  // The "saved record keeps the name" half of scenario 4 needs records (US-02).
  it('scenario 4: removes a value only after confirmation', async () => {
    render(<CatalogScreen catalog={catalog} />);
    await addProducer('Ana');
    await screen.findByText('Ana');

    click('Excluir Ana');
    expect(await catalog.list('producer')).toHaveLength(1);
    click('Confirmar exclusão');

    expect(await screen.findByText('Nenhum produtor cadastrado.')).toBeInTheDocument();
  });
});
