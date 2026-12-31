import { useEffect, useState } from 'react';
import { buildSheet } from '../../application/sheet';
import type { SheetExport } from '../../application/sheetExport';
import type { SprayRecord } from '../../domain/sprayRecord';
import { ScreenHeader } from '../components/ScreenHeader';
import { SheetPreview } from '../components/SheetPreview';
import { ROUTES } from '../routes';

interface PdfScreenProps {
  record: SprayRecord;
  sheets: SheetExport;
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  // Some browsers start reading the file only after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** T08: preview, download and share (US-08). */
export function PdfScreen({ record, sheets }: PdfScreenProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Generated up front: browsers only allow sharing right after a tap.
  useEffect(() => {
    let isStale = false;
    sheets
      .createPdf(record)
      .then((created) => !isStale && setFile(created))
      .catch((reason) => {
        console.error(reason);
        if (!isStale) setError('Não foi possível gerar o PDF. Volte e tente de novo.');
      });
    return () => {
      isStale = true;
    };
  }, [sheets, record]);

  const share = (created: File) =>
    sheets.share(created).catch((reason) => {
      console.error(reason);
      setError('Não foi possível compartilhar. Baixe o PDF e envie o arquivo.');
    });

  return (
    <div className="screen">
      <ScreenHeader title="PDF da ficha" backHref={ROUTES.review} />

      <main className="screen-content fields">
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <SheetPreview sheet={buildSheet(record)} />
        {!file && !error && <p role="status">Gerando o PDF...</p>}
        {file && <p role="status">Arquivo pronto: {file.name}</p>}
      </main>

      <footer className="screen-actions">
        {file && sheets.canShare(file) && (
          <button type="button" className="button-primary" onClick={() => share(file)}>
            Compartilhar
          </button>
        )}
        {file && (
          <button type="button" className="button-secondary" onClick={() => download(file)}>
            Baixar PDF
          </button>
        )}
      </footer>
    </div>
  );
}
