import pdfMake from 'pdfmake/build/pdfmake';
import { buildSheet, sheetFileName } from '../../application/sheet';
import type { SprayRecord } from '../../domain/sprayRecord';
import bold from './fonts/Montserrat-Bold.ttf?inline';
import regular from './fonts/Montserrat-Regular.ttf?inline';
import { buildSheetDocument } from './sheetDocument';

const base64 = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(',') + 1);

// The fonts travel inside the bundle, so the PDF is generated offline.
pdfMake.addVirtualFileSystem({
  'Montserrat-Regular.ttf': base64(regular),
  'Montserrat-Bold.ttf': base64(bold),
});
pdfMake.addFonts({
  Montserrat: {
    normal: 'Montserrat-Regular.ttf',
    bold: 'Montserrat-Bold.ttf',
    italics: 'Montserrat-Regular.ttf',
    bolditalics: 'Montserrat-Bold.ttf',
  },
});

export async function renderSheetPdf(record: SprayRecord): Promise<File> {
  const blob = await pdfMake.createPdf(buildSheetDocument(buildSheet(record))).getBlob();
  return new File([blob], sheetFileName(record), { type: 'application/pdf' });
}
