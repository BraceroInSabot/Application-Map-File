import { fakeBackup, fakeSheets } from '../../test-fakes';
import { createSprayRecords } from '../../application/sprayRecords';
import { createDexieSprayRecordRepository } from '../../infrastructure/dexieSprayRecordRepository';
import 'fake-indexeddb/auto';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCatalog, type Catalog } from '../../application/catalog';
import { createProductSuggestions, type ProductSuggestions } from '../../application/productSuggestions';
import { createDatabase, type AppDatabase } from '../../infrastructure/database';
import { createDexieKnownProductRepository } from '../../infrastructure/dexieKnownProductRepository';
import { createDexieCatalogRepository } from '../../infrastructure/dexieCatalogRepository';
import { App } from '../App';

let database: AppDatabase;
let catalog: Catalog;
let products: ProductSuggestions;

beforeEach(() => {
  window.location.hash = '';
  database = createDatabase('record-flow-test');
  catalog = createCatalog(createDexieCatalogRepository(database));
  products = createProductSuggestions(createDexieKnownProductRepository(database));
});

afterEach(() => database.delete());

async function openNewRecord() {
  render(<App catalog={catalog} products={products} records={createSprayRecords(createDexieSprayRecordRepository(database))} sheets={fakeSheets()} backup={fakeBackup(database)} />);
  fireEvent.click(screen.getByRole('link', { name: 'Nova ficha' }));
  await screen.findByRole('heading', { name: 'Dados da ficha' });
}

const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const fill = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });

describe('US-02 new record', () => {
  it('scenario 1: comes filled with the defaults', async () => {
    await catalog.save({ type: 'producer', name: 'Ana', isDefault: true });
    await catalog.save({ type: 'property', name: 'Estância Primavera', isDefault: true });
    await catalog.save({ type: 'crop', name: 'Laranja', isDefault: false });

    await openNewRecord();

    await waitFor(() => expect(field('Produtor').value).toBe('Ana'));
    await waitFor(() => expect(field('Propriedade').value).toBe('Estância Primavera'));
    expect(field('Produção').value).toBe('');
  });

  it('scenario 2: changing the record keeps the catalog default', async () => {
    await catalog.save({ type: 'property', name: 'Primavera', isDefault: true });
    await catalog.save({ type: 'property', name: 'Boa Vista', isDefault: false });
    await openNewRecord();
    await screen.findByRole('option', { name: 'Boa Vista' });

    fill('Propriedade', 'Boa Vista');

    expect(field('Propriedade').value).toBe('Boa Vista');
    const items = await catalog.list('property');
    expect(items.find((item) => item.isDefault)?.name).toBe('Primavera');
  });

  it('scenario 3: refuses an end date before the start and says why', async () => {
    await openNewRecord();

    fill('Início', '2026-01-31');
    fill('Término', '2026-01-01');

    expect(screen.getByRole('alert')).toHaveTextContent('O término não pode ser antes do início.');
    expect(screen.getByRole('button', { name: 'Avançar' })).toBeDisabled();

    fill('Término', '2026-01-31');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Avançar' })).toBeEnabled();
  });

  it('scenario 4: registers a producer without leaving the record', async () => {
    await openNewRecord();
    fill('Início', '2026-01-10');

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar produtor' }));
    fill('Nome do cadastro (produtor)', 'Ana');
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(field('Produtor').value).toBe('Ana'));
    expect(field('Início').value).toBe('2026-01-10');
  });

  it('keeps what was typed after going to the products and back', async () => {
    await openNewRecord();
    fill('Pragas / doenças / alvos (opcional)', 'Ácaro');

    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    await screen.findByRole('heading', { name: 'Produtos' });
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));

    await screen.findByRole('heading', { name: 'Dados da ficha' });
    expect(field('Pragas / doenças / alvos (opcional)').value).toBe('Ácaro');
  });

  it('keeps dates, options and targets after leaving for the home screen', async () => {
    await openNewRecord();
    fill('Início', '2026-01-10');
    fill('Término', '2026-01-12');
    fill('Pragas / doenças / alvos (opcional)', 'Ácaro');
    fireEvent.click(field('Unilateral - um lado acionado'));

    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    fireEvent.click(await screen.findByRole('link', { name: /Rascunho/ }));
    await screen.findByRole('heading', { name: 'Dados da ficha' });

    expect(field('Início').value).toBe('2026-01-10');
    expect(field('Término').value).toBe('2026-01-12');
    expect(field('Pragas / doenças / alvos (opcional)').value).toBe('Ácaro');
    expect(field('Unilateral - um lado acionado').checked).toBe(true);
    expect(field('Bilateral - dois lados acionados').checked).toBe(false);
  });

  it('starts blank again with "Nova ficha"', async () => {
    await openNewRecord();
    fill('Início', '2026-01-10');
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));

    fireEvent.click(await screen.findByRole('link', { name: 'Nova ficha' }));
    await screen.findByRole('heading', { name: 'Dados da ficha' });

    await waitFor(() => expect(field('Início').value).toBe(''));
  });
});
