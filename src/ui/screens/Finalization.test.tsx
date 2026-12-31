import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCatalog } from '../../application/catalog';
import { createProductSuggestions } from '../../application/productSuggestions';
import { createSprayRecords, type SprayRecords } from '../../application/sprayRecords';
import { createDatabase, type AppDatabase } from '../../infrastructure/database';
import { createDexieCatalogRepository } from '../../infrastructure/dexieCatalogRepository';
import { createDexieKnownProductRepository } from '../../infrastructure/dexieKnownProductRepository';
import { createDexieSprayRecordRepository } from '../../infrastructure/dexieSprayRecordRepository';
import { App } from '../App';
import { fakeBackup, fakeSheets } from '../../test-fakes';

let database: AppDatabase;
let records: SprayRecords;

beforeEach(async () => {
  window.location.hash = '';
  database = createDatabase('finalization-test');
  records = createSprayRecords(createDexieSprayRecordRepository(database));
  const catalog = createCatalog(createDexieCatalogRepository(database));
  await catalog.save({ type: 'producer', name: 'Ana', isDefault: true });
  await catalog.save({ type: 'property', name: 'Primavera', isDefault: true });
  await catalog.save({ type: 'crop', name: 'Laranja', isDefault: true });
});

afterEach(() => database.delete());

const heading = (name: string) => screen.findByRole('heading', { name });
const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const fill = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const follow = (name: string | RegExp) => fireEvent.click(screen.getByRole('link', { name }));

function openApp() {
  window.location.hash = '';
  render(
    <App
      catalog={createCatalog(createDexieCatalogRepository(database))}
      products={createProductSuggestions(createDexieKnownProductRepository(database))}
      records={records}
      sheets={fakeSheets()} backup={fakeBackup(database)}
    />,
  );
}

function closeApp() {
  cleanup();
}

async function startRecord({ start = '2026-01-10', end = '2026-01-12' } = {}) {
  openApp();
  follow('Nova ficha');
  await heading('Dados da ficha');
  await waitFor(() => expect(field('Produção').value).toBe('Laranja'));
  fill('Início', start);
  if (end) fill('Término', end);
  click('Avançar');
  await heading('Produtos');
}

async function addProduct() {
  click('Adicionar produto');
  await heading('Novo produto');
  fill('Nome comercial', 'Produto A');
  fill('Princípio ativo', 'Ativo A');
  fill('Dosagem', '1');
  fill('Unidade da dosagem', 'L');
  fill('Data da aplicação', '2026-01-11');
  fill('Nº de bombas', '2');
  click('Salvar produto');
  await heading('Produtos');
}

async function review() {
  follow('Revisar ficha');
  await heading('Revisão');
}

const statusInHistory = async () => (await records.list())[0]?.record.status;

describe('US-05 drafts and finalization', () => {
  it('scenario 1: keeps the typed data after closing the app', async () => {
    await startRecord();
    click('Adicionar produto');
    await heading('Novo produto');
    fill('Nome comercial', 'Meio digitado');
    await waitFor(async () =>
      expect((await records.list())[0]?.unsavedProduct?.input.commercialName).toBe('Meio digitado'),
    );
    closeApp();

    openApp();
    fireEvent.click(await screen.findByRole('link', { name: /Primavera.*Rascunho/ }));
    await heading('Dados da ficha');
    expect(field('Início').value).toBe('2026-01-10');
    click('Avançar');
    await heading('Produtos');
    click('Adicionar produto');
    await heading('Novo produto');
    expect(field('Nome comercial').value).toBe('Meio digitado');
  });

  it('does not store a new record that was not touched', async () => {
    openApp();
    follow('Nova ficha');
    await heading('Dados da ficha');
    follow('Voltar');

    expect(await screen.findByText('Nenhuma ficha registrada.')).toBeInTheDocument();
  });

  it('scenario 2: lists the pendency and takes the user to the field', async () => {
    await startRecord({ end: '' });
    await addProduct();
    await review();

    click('Finalizar');
    follow('Informe o término');

    await heading('Dados da ficha');
    await waitFor(() => expect(field('Término')).toHaveFocus());
    expect(await statusInHistory()).toBe('draft');
  });

  it('scenario 3: warns about a date outside the period and still finalizes', async () => {
    await startRecord();
    await addProduct();
    follow('Voltar');
    await heading('Dados da ficha');
    fill('Início', '2026-01-12');
    click('Avançar');
    await heading('Produtos');
    await review();

    expect(screen.getByText(/Produto A: data fora do período/)).toBeInTheDocument();
    click('Finalizar');

    await waitFor(async () => expect(await statusInHistory()).toBe('finalized'));
    expect(screen.getByRole('status')).toHaveTextContent('Finalizada');
  });

  it('returns a finalized record to draft once its data changes', async () => {
    await startRecord();
    await addProduct();
    await review();
    click('Finalizar');
    await waitFor(async () => expect(await statusInHistory()).toBe('finalized'));

    follow('Editar ficha');
    await heading('Dados da ficha');
    expect(await statusInHistory()).toBe('finalized');
    fill('Pragas / doenças / alvos (opcional)', 'Ácaro');

    await waitFor(async () => expect(await statusInHistory()).toBe('draft'));
  });
});
