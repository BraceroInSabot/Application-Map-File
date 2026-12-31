import 'fake-indexeddb/auto';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDatabase, type AppDatabase } from '../../infrastructure/database';
import { fakeBackup } from '../../test-fakes';
import { sampleRecord } from '../../test-records';
import { BackupScreen } from './BackupScreen';

let database: AppDatabase;

beforeEach(async () => {
  database = createDatabase('backup-screen-test');
  await database.catalogItems.add({ id: 1, type: 'producer', name: 'Ana', isDefault: true });
  const record = { ...sampleRecord(1), signatures: { applicator: [[[1, 2] as [number, number]]] } };
  await database.sprayRecords.add({ id: record.id, record, unsavedProduct: null });
});

afterEach(() => database.delete());

const open = () => render(<BackupScreen backup={fakeBackup(database)} onRestored={() => {}} />);

const choose = (text: string) =>
  fireEvent.change(screen.getByLabelText('Escolher arquivo'), {
    target: { files: [new File([text], 'copia.json')] },
  });

async function exportedFile() {
  let saved: Blob | undefined;
  URL.createObjectURL = vi.fn((blob: Blob) => {
    saved = blob;
    return 'blob:copia';
  });
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  fireEvent.click(await screen.findByRole('button', { name: 'Salvar no aparelho' }));
  return saved!.text();
}

describe('US-09 backup', () => {
  it('scenario 1: exports catalogs, records and signatures', async () => {
    open();

    const { data } = JSON.parse(await exportedFile());

    expect(data.catalogItems).toHaveLength(1);
    expect(data.records[0].record.signatures.applicator).toBeDefined();
  });

  it('scenario 2: restores the file after confirmation', async () => {
    open();
    const file = await exportedFile();
    await database.sprayRecords.clear();
    await database.catalogItems.add({ id: 2, type: 'crop', name: 'Outra', isDefault: false });

    choose(file);
    expect(await screen.findByText(/1 ficha e 1 cadastro/)).toBeInTheDocument();
    expect(await database.sprayRecords.count()).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Substituir dados' }));

    expect(await screen.findByText('Dados restaurados.')).toBeInTheDocument();
    await waitFor(async () => expect(await database.sprayRecords.count()).toBe(1));
    expect(await database.catalogItems.toArray()).toMatchObject([{ name: 'Ana' }]);
  });

  it('scenario 3: refuses an invalid file and keeps the data', async () => {
    open();

    choose('not a backup');

    expect(await screen.findByRole('alert')).toHaveTextContent('Arquivo inválido');
    expect(await database.sprayRecords.count()).toBe(1);
  });
});
