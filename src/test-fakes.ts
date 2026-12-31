import type { SheetExport } from './application/sheetExport';

export const fakeSheets = (overrides: Partial<SheetExport> = {}): SheetExport => ({
  createPdf: async () => new File(['%PDF'], 'ficha.pdf', { type: 'application/pdf' }),
  canShare: () => false,
  share: async () => {},
  ...overrides,
});
