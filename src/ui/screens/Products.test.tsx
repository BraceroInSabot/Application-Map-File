import { fakeBackup, fakeSheets } from '../../test-fakes';
import { createSprayRecords } from '../../application/sprayRecords';
import { createDexieSprayRecordRepository } from '../../infrastructure/dexieSprayRecordRepository';
import 'fake-indexeddb/auto';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCatalog } from '../../application/catalog';
import { createProductSuggestions, type ProductSuggestions } from '../../application/productSuggestions';
import { createDatabase, type AppDatabase } from '../../infrastructure/database';
import { createDexieCatalogRepository } from '../../infrastructure/dexieCatalogRepository';
import { createDexieKnownProductRepository } from '../../infrastructure/dexieKnownProductRepository';
import { App } from '../App';

let database: AppDatabase;
let products: ProductSuggestions;

beforeEach(() => {
  window.location.hash = '';
  database = createDatabase('products-test');
  products = createProductSuggestions(createDexieKnownProductRepository(database));
});

afterEach(() => database.delete());

const heading = (name: string) => screen.findByRole('heading', { name });
const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const fill = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

async function openProducts(period?: { start: string; end: string }) {
  render(<App catalog={createCatalog(createDexieCatalogRepository(database))} products={products} records={createSprayRecords(createDexieSprayRecordRepository(database))} sheets={fakeSheets()} backup={fakeBackup(database)} />);
  fireEvent.click(screen.getByRole('link', { name: 'Nova ficha' }));
  await heading('Dados da ficha');
  if (period) {
    fill('Início', period.start);
    fill('Término', period.end);
  }
  click('Avançar');
  await heading('Produtos');
}

function fillProduct(name: string) {
  fill('Nome comercial', name);
  fill('Princípio ativo', 'Ativo A');
  fill('Dosagem', '1,5');
  fill('Unidade da dosagem', 'L');
  fill('Data da aplicação', '2026-01-10');
  fill('Nº de bombas', '2,5');
}

async function addProduct(name: string) {
  click('Adicionar produto');
  await heading('Novo produto');
  fillProduct(name);
  click('Salvar produto');
  await heading('Produtos');
}

describe('US-03 applied products', () => {
  it('scenario 1: lists the saved product', async () => {
    await openProducts();

    await addProduct('Produto A');

    expect(screen.getByText('Produto A')).toBeInTheDocument();
    expect(screen.getByText('Dosagem: 1,5 L')).toBeInTheDocument();
    expect(screen.getByText('Bombas: 2,5')).toBeInTheDocument();
  });

  it('scenario 2: refuses an eleventh product and says the limit', async () => {
    await openProducts();
    for (let index = 1; index <= 10; index += 1) await addProduct(`Produto ${index}`);

    click('Adicionar produto');

    expect(screen.getByRole('alert')).toHaveTextContent('no máximo 10 produtos');
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
  });

  it('scenario 3: suggests name and ingredient, leaving the dosage empty', async () => {
    await products.remember({ commercialName: 'Produto A', activeIngredient: 'Ativo A' });
    await openProducts();
    click('Adicionar produto');
    await heading('Novo produto');

    fill('Nome comercial', 'prod');
    fireEvent.click(await screen.findByRole('button', { name: /Produto A/ }));

    expect(field('Nome comercial').value).toBe('Produto A');
    expect(field('Princípio ativo').value).toBe('Ativo A');
    expect(field('Dosagem').value).toBe('');
  });

  it.each(['Dosagem', 'Nº de bombas'])('scenario 4: refuses zero in "%s"', async (label) => {
    await openProducts();
    click('Adicionar produto');
    await heading('Novo produto');
    fillProduct('Produto A');

    fill(label, '0');
    click('Salvar produto');

    expect(screen.getByRole('alert')).toHaveTextContent('maior que zero');
  });

  it('keeps a half-typed product when going back', async () => {
    await openProducts();
    click('Adicionar produto');
    await heading('Novo produto');
    fill('Nome comercial', 'Meio digitado');

    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await heading('Produtos');
    click('Adicionar produto');
    await heading('Novo produto');

    expect(field('Nome comercial').value).toBe('Meio digitado');
  });

  it('does not reopen the form when going back after saving', async () => {
    await openProducts();
    await addProduct('Produto A');

    window.history.back();

    await heading('Dados da ficha');
  });

  it('refuses an application date outside the record period', async () => {
    await openProducts({ start: '2026-01-11', end: '2026-01-20' });
    click('Adicionar produto');
    await heading('Novo produto');
    fillProduct('Produto A');

    click('Salvar produto');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'A data deve estar entre 11/01/2026 e 20/01/2026.',
    );
  });

  it('flags a product left outside a period changed later', async () => {
    await openProducts();
    await addProduct('Produto A');
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await heading('Dados da ficha');
    fill('Início', '2026-02-01');

    click('Avançar');
    await heading('Produtos');

    expect(screen.getByText(/A data não pode ser antes de 01\/02\/2026/)).toBeInTheDocument();
  });

  it('US-04 scenario 1: shows no optional field until asked', async () => {
    await openProducts();

    await addProduct('Produto A');

    expect(screen.queryByText(/receituário/)).not.toBeInTheDocument();
  });

  // The PDF half of scenario 2 belongs to US-08.
  it('US-04 scenario 2: keeps an included prescription number', async () => {
    await openProducts();
    click('Adicionar produto');
    await heading('Novo produto');
    fillProduct('Produto A');
    click('Incluir mais campos');
    click('Nº do receituário');
    fill('Nº do receituário', '123');

    click('Salvar produto');
    await heading('Produtos');

    expect(screen.getByText('Nº do receituário: 123')).toBeInTheDocument();
  });

  it('US-04 scenario 3: hiding a filled field, once confirmed, clears it', async () => {
    await openProducts();
    click('Adicionar produto');
    await heading('Novo produto');
    fillProduct('Produto A');
    click('Incluir mais campos');
    click('Observações');
    fill('Observações', 'Vento forte');

    click('Ocultar Observações');
    expect(field('Observações').value).toBe('Vento forte');
    click('Ocultar e apagar');
    click('Salvar produto');
    await heading('Produtos');

    expect(screen.queryByText(/Vento forte/)).not.toBeInTheDocument();
  });

  it('edits and removes a product', async () => {
    await openProducts();
    await addProduct('Produto A');

    fireEvent.click(screen.getByRole('link', { name: 'Editar Produto A' }));
    await heading('Editar produto');
    fill('Dosagem', '3');
    click('Salvar produto');
    await heading('Produtos');
    expect(screen.getByText('Dosagem: 3 L')).toBeInTheDocument();

    click('Remover Produto A');
    click('Confirmar remoção');
    await waitFor(() => expect(screen.getByText('Nenhum produto adicionado.')).toBeInTheDocument());
  });
});
