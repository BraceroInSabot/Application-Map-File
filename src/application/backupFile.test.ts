import { describe, expect, it } from 'vitest';
import { sampleRecord } from '../test-records';
import { parseBackup, serializeBackup } from './backupFile';

const data = {
  catalogItems: [{ id: 1, type: 'producer' as const, name: 'Ana', isDefault: true }],
  knownProducts: [{ commercialName: 'Produto 1', activeIngredient: 'Ativo 1' }],
  records: [
    {
      record: { ...sampleRecord(2), signatures: { applicator: [[[1, 2] as [number, number]]] } },
      unsavedProduct: null,
    },
  ],
};
const file = serializeBackup({ exportedAt: new Date('2026-05-01T12:00:00Z'), data });

const edited = (change: (json: any) => void) => {
  const json = JSON.parse(file);
  change(json);
  return JSON.stringify(json);
};

describe('backup file', () => {
  it('states its format version and reads back what it wrote', () => {
    expect(JSON.parse(file).formatVersion).toBe(1);
    expect(parseBackup(file)?.data).toEqual(data);
  });

  it('adds missing keys and keeps unknown ones', () => {
    const older = edited((json) => {
      const { record } = json.data.records[0];
      delete record.signatures;
      delete record.applications[0].notes;
      record.futureKey = 'kept';
    });

    const record = parseBackup(older)?.data.records[0]?.record;

    expect(record?.signatures).toEqual({});
    expect(record?.applications[0]?.notes).toBeNull();
    expect(record).toHaveProperty('futureKey', 'kept');
  });

  it.each([
    ['an empty file', ''],
    ['text that is not JSON', 'abc'],
    ['another JSON', '{"name":"x"}'],
    ['a truncated file', file.slice(0, file.length / 2)],
    ['a newer format', edited((json) => (json.formatVersion = 99))],
    ['a missing list', edited((json) => delete json.data.records)],
    ['a record without id', edited((json) => delete json.data.records[0].record.id)],
    ['a dosage typed as text', edited((json) => (json.data.records[0].record.applications[0].dosage = '1'))],
    ['a broken signature', edited((json) => (json.data.records[0].record.signatures = { applicator: 'x' }))],
  ])('refuses %s', (_name, text) => {
    expect(parseBackup(text)).toBeNull();
  });
});
