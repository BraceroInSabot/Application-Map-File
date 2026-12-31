import 'fake-indexeddb/auto';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCatalog } from '../../application/catalog';
import { createProductSuggestions } from '../../application/productSuggestions';
import { buildSheet } from '../../application/sheet';
import { createSprayRecords, type SprayRecords } from '../../application/sprayRecords';
import { createDatabase, type AppDatabase } from '../../infrastructure/database';
import { createDexieCatalogRepository } from '../../infrastructure/dexieCatalogRepository';
import { createDexieKnownProductRepository } from '../../infrastructure/dexieKnownProductRepository';
import { createDexieSprayRecordRepository } from '../../infrastructure/dexieSprayRecordRepository';
import { fakeBackup, fakeSheets } from '../../test-fakes';
import { sampleRecord } from '../../test-records';
import { App } from '../App';

let database: AppDatabase;
let records: SprayRecords;

beforeEach(async () => {
  window.location.hash = '';
  database = createDatabase('signatures-test');
  records = createSprayRecords(createDexieSprayRecordRepository(database));
  await records.save({ record: { ...sampleRecord(1), status: 'draft' }, unsavedProduct: null });
});

afterEach(() => database.delete());

const heading = (name: string) => screen.findByRole('heading', { name });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const follow = (name: string | RegExp) => fireEvent.click(screen.getByRole('link', { name }));
const saved = async () => (await records.list())[0]!.record;

async function openReview() {
  render(
    <App
      catalog={createCatalog(createDexieCatalogRepository(database))}
      products={createProductSuggestions(createDexieKnownProductRepository(database))}
      records={records}
      sheets={fakeSheets()} backup={fakeBackup(database)}
    />,
  );
  fireEvent.click(await screen.findByRole('link', { name: /Rascunho/ }));
  await heading('Dados da ficha');
  window.location.hash = '#/ficha/revisao';
  await heading('Revisão');
}

async function sign(role = 'Responsável pela aplicação') {
  follow(`Assinar: ${role}`);
  await heading('Assinatura');
  const pad = screen.getByRole('img', { name: 'Quadro de assinatura' });
  fireEvent.pointerDown(pad, { clientX: 20, clientY: 40 });
  fireEvent.pointerMove(pad, { clientX: 90, clientY: 80 });
  fireEvent.pointerUp(pad);
  click('Confirmar');
  await heading('Revisão');
}

async function finalize() {
  click('Finalizar');
  await waitFor(async () => expect((await saved()).status).toBe('finalized'));
}

describe('US-06 signatures', () => {
  it('scenario 1: the drawing appears on the review and on the sheet', async () => {
    await openReview();
    await sign();

    expect(screen.getByRole('img', { name: 'Assinatura: Responsável pela aplicação' })).toBeInTheDocument();
    await waitFor(async () => expect((await saved()).signatures?.applicator).toHaveLength(1));
    const [applicator, technician] = buildSheet(await saved()).signatures;
    expect(applicator?.svg).toContain('<path');
    expect(technician?.svg).toBeNull();
  });

  it('scenario 2: finalizes without signatures and leaves the lines blank', async () => {
    await openReview();
    await finalize();

    expect(buildSheet(await saved()).signatures.map(({ svg }) => svg)).toEqual([null, null]);
  });

  it('keeps a finalized record finalized when it is signed', async () => {
    await openReview();
    await finalize();
    await sign('Responsável técnico / conferência');

    await waitFor(async () => expect((await saved()).signatures?.technician).toBeDefined());
    expect((await saved()).status).toBe('finalized');
  });

  it('scenario 3: removes the signatures once the data changes, after a warning', async () => {
    await openReview();
    await sign();
    await finalize();
    click('Editar ficha');
    follow('Continuar e editar');
    await heading('Dados da ficha');
    fireEvent.change(screen.getByLabelText('Pragas / doenças / alvos (opcional)'), {
      target: { value: 'Ácaro' },
    });

    await waitFor(async () => expect((await saved()).signatures).toEqual({}));
    expect((await saved()).status).toBe('draft');
  });

  it('cancels without storing, and only confirms a drawing', async () => {
    await openReview();
    follow('Assinar: Responsável pela aplicação');
    await heading('Assinatura');

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeDisabled();
    click('Cancelar');
    await heading('Revisão');
    expect((await saved()).signatures).toBeUndefined();
  });
});
