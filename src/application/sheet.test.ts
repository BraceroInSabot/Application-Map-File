import { describe, expect, it } from 'vitest';
import { sampleRecord } from '../test-records';
import { buildSheet, COLUMNS, INFO_WIDTHS, ACTIVATION_WIDTHS, SHEET_WIDTH, sheetFileName } from './sheet';

const total = (widths: number[]) => widths.reduce((sum, width) => sum + width, 0);

describe('buildSheet', () => {
  it('keeps every column and the ten rows, even when optional values are empty', () => {
    const { rows } = buildSheet(sampleRecord(1));

    expect(rows).toHaveLength(10);
    expect(rows[0]).toHaveLength(COLUMNS.length);
    expect(rows[0]?.slice(0, 6)).toEqual(['1', 'Produto 1', 'Ativo 1', '1,5 L', '11/01/2026', '2']);
    expect(rows[9]).toEqual(['10', ...Array<string>(12).fill('')]);
    expect(COLUMNS.map((column) => column.header)).toContain('Receituário\nNº');
  });

  it('prints the fields the app does not record as blank labels, like the paper form', () => {
    const pairs = buildSheet(sampleRecord(1)).info.flat();

    expect(pairs).toContainEqual(['Modelo do trator:', '']);
    expect(pairs).toContainEqual(['Marcha trabalhada:', '']);
  });

  it('spans the same width in every block', () => {
    for (const widths of [INFO_WIDTHS, ACTIVATION_WIDTHS, COLUMNS.map((column) => column.width)]) {
      expect(total(widths)).toBe(SHEET_WIDTH);
    }
  });

  it('names the file after the property and the start date', () => {
    expect(sheetFileName(sampleRecord(1))).toBe('ficha-estancia-sao-joao-2026-01-10.pdf');
  });
});
