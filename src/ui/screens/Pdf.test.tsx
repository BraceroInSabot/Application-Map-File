import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { fakeSheets } from '../../test-fakes';
import { sampleRecord } from '../../test-records';
import { PdfScreen } from './PdfScreen';
import { ReviewScreen } from './ReviewScreen';

const record = sampleRecord(1);

describe('US-08 PDF and sharing', () => {
  it('offers the PDF only for finalized records', () => {
    render(<ReviewScreen record={{ ...record, status: 'draft' }} onFinalize={() => {}} onFix={() => {}} />);

    expect(screen.queryByRole('link', { name: 'Gerar PDF' })).not.toBeInTheDocument();
  });

  it('previews the sheet with the record data', async () => {
    render(<PdfScreen record={record} sheets={fakeSheets()} />);

    expect(await screen.findByText(/Arquivo pronto/)).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveTextContent('Estância São João');
  });

  it('shares the file where the browser supports it', async () => {
    const share = vi.fn(async () => {});
    render(<PdfScreen record={record} sheets={fakeSheets({ canShare: () => true, share })} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Compartilhar' }));

    expect(share).toHaveBeenCalledOnce();
  });

  it('scenario 4: still downloads when the browser cannot share files', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:ficha');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<PdfScreen record={record} sheets={fakeSheets()} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Baixar PDF' }));

    expect(screen.queryByRole('button', { name: 'Compartilhar' })).not.toBeInTheDocument();
    expect(click).toHaveBeenCalledOnce();
  });
});
