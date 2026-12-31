// @vitest-environment node
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sampleRecord } from '../../test-records';
import { renderSheetPdf } from './renderSheetPdf';

async function render(products: number, text = '') {
  const file = await renderSheetPdf({
    ...sampleRecord(products, text),
    signatures: { applicator: [[[10, 10], [200, 90]]], technician: [[[5, 5]]] },
  });
  const bytes = Buffer.from(await file.arrayBuffer());
  return { file, bytes, source: bytes.toString('latin1') };
}

describe('renderSheetPdf', () => {
  it.each([
    ['an ordinary record', 2, ''],
    ['ten products with long values', 10, ' texto comprido de teste'],
  ])('draws %s on one A4 landscape page', async (name, products, text) => {
    const { file, bytes, source } = await render(products, text);
    if (process.env.SHEET_OUT) writeFileSync(`${process.env.SHEET_OUT}/${name.split(' ')[0]}.pdf`, bytes);

    expect(file.type).toBe('application/pdf');
    expect(source.match(/\/Type \/Page\b/g)).toHaveLength(1);
    expect(source).toMatch(/MediaBox \[0 0 841\.89 595\.28\]/);
  });
});
