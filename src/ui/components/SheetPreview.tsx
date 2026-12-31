import type { CSSProperties } from 'react';
import {
  ACTIVATION_TITLE,
  ACTIVATION_WIDTHS,
  COLUMNS,
  INFO_WIDTHS,
  SHEET_NOTES,
  SHEET_TITLE,
  SHEET_WIDTH,
  TARGETS_TITLE,
  type Sheet,
} from '../../application/sheet';
import '../styles/sheet.css';

const Columns = ({ widths }: { widths: number[] }) => (
  <colgroup>
    {widths.map((width, index) => (
      <col key={index} style={{ width: `${(width / SHEET_WIDTH) * 100}%` }} />
    ))}
  </colgroup>
);

/** An on-screen copy of the PDF, scaled to the width of the screen. */
export function SheetPreview({ sheet }: { sheet: Sheet }) {
  return (
    <div className="sheet-frame">
      <article className="sheet" aria-label="Pré-visualização da ficha" style={{ '--width': SHEET_WIDTH } as CSSProperties}>
        <table className="sheet-title">
          <tbody>
            <tr>
              <th>{SHEET_TITLE}</th>
            </tr>
            <tr>
              <td />
            </tr>
          </tbody>
        </table>

        <table className="sheet-info">
          <Columns widths={INFO_WIDTHS} />
          <tbody>
            {sheet.info.map((pairs, row) => (
              <tr key={row}>
                {pairs.flatMap(([label, value]) => [
                  <th key={label} scope="row">
                    {label}
                  </th>,
                  <td key={`${label} value`}>{value}</td>,
                ])}
              </tr>
            ))}
          </tbody>
        </table>

        <table className="sheet-activation">
          <Columns widths={ACTIVATION_WIDTHS} />
          <tbody>
            <tr>
              <th colSpan={2}>{ACTIVATION_TITLE}</th>
              <th>{TARGETS_TITLE}</th>
            </tr>
            <tr>
              {sheet.activation.map(({ label, isChecked }) => (
                <td key={label}>
                  <span aria-hidden="true">{isChecked ? '☒' : '☐'}</span> {label}
                </td>
              ))}
              <td>{sheet.targets}</td>
            </tr>
          </tbody>
        </table>

        <table className="sheet-products">
          <Columns widths={COLUMNS.map((column) => column.width)} />
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th key={column.header}>{column.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row, index) => (
              <tr key={index}>
                {row.map((value, column) => (
                  <td key={column}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="sheet-notes">
          {SHEET_NOTES.map((note) => (
            <li key={note}>· {note}</li>
          ))}
        </ul>

        <div className="sheet-signatures">
          {sheet.signatures.map(({ title, svg }) => (
            <p key={title}>
              {title}
              {svg && <img src={`data:image/svg+xml,${encodeURIComponent(svg)}`} alt={`Assinatura: ${title}`} />}
            </p>
          ))}
        </div>
      </article>
    </div>
  );
}
