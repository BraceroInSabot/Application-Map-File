import type { Content, CustomTableLayout, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces';
import {
  ACTIVATION_TITLE,
  ACTIVATION_WIDTHS,
  COLUMNS,
  INFO_WIDTHS,
  PAGE_WIDTH,
  SHEET_NOTES,
  SHEET_TITLE,
  SHEET_WIDTH,
  TARGETS_TITLE,
  type Sheet,
} from '../../application/sheet';

const BORDER = 0.75;
const PADDING = 2;
const DARK = '#3c3c3c';
const GREY = '#6a6a6a';
const INK = '#1a1a1a';
const SIDE_MARGIN = (PAGE_WIDTH - SHEET_WIDTH) / 2;
const SIGNATURE_WIDTH = 205;
const SIGNATURE_HEIGHT = 27;
/** The paper form leaves the second signature short of the right edge. */
const SIGNATURE_GAP = 281;

const layout: CustomTableLayout = {
  hLineWidth: () => BORDER,
  vLineWidth: () => BORDER,
  hLineColor: () => INK,
  vLineColor: () => INK,
  paddingLeft: () => PADDING,
  paddingRight: () => PADDING,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

/** pdfmake widths exclude padding and borders, so they are taken off the outer width. */
const inner = (outer: number) => outer - PADDING * 2 - BORDER;

function table(widths: number[], heights: number[], body: TableCell[][], marginTop = 0): Content {
  return {
    table: { widths: widths.map(inner), heights: heights.map((h) => h - BORDER), body },
    layout,
    margin: [0, marginTop, 0, 0],
  };
}

/** Shrinks long values so that they stay inside their box and the sheet stays on one page. */
export function fitFontSize(text: string, width: number, height: number, base = 8): number {
  const longestWord = Math.max(0, ...text.split(/\s+/).map((word) => word.length));
  let size = base;
  while (size > 5) {
    const perLine = Math.floor(width / (size * 0.58));
    const lines = Math.ceil(text.length / Math.max(perLine, 1));
    if (longestWord <= perLine && lines * size * 1.22 <= height) break;
    size -= 0.5;
  }
  return size;
}

const value = (
  text: string,
  width: number,
  height: number,
  base = 8,
  alignment: 'left' | 'center' = 'left',
): TableCell => ({
  text,
  alignment,
  fontSize: fitFontSize(text, inner(width), height, base),
  verticalAlignment: 'middle',
});

const heading = (text: string, fillColor: string, fontSize: number): TableCell => ({
  text,
  fillColor,
  fontSize,
  color: '#ffffff',
  bold: true,
  alignment: 'center',
  verticalAlignment: 'middle',
});

function infoTable({ info }: Sheet): Content {
  const heights = [17, 17, 28];
  const body = info.map((pairs, row) =>
    pairs.flatMap(([label, text], pair) => [
      { text: label, fontSize: 8.5, verticalAlignment: 'middle' } as TableCell,
      value(text, INFO_WIDTHS[pair * 2 + 1] ?? 0, heights[row] ?? 17, 9),
    ]),
  );
  // Overlaps the border of the title block, so that the line is not doubled.
  return table(INFO_WIDTHS, heights, body, -BORDER);
}

function checkbox(label: string, isChecked: boolean): TableCell {
  const mark = [
    { type: 'line' as const, x1: 1.5, y1: 1.5, x2: 7.5, y2: 7.5, lineWidth: 1.2 },
    { type: 'line' as const, x1: 7.5, y1: 1.5, x2: 1.5, y2: 7.5, lineWidth: 1.2 },
  ];
  return {
    columns: [
      {
        width: 9,
        canvas: [{ type: 'rect', x: 0, y: 0, w: 9, h: 9, lineWidth: BORDER }, ...(isChecked ? mark : [])],
      },
      { text: label, fontSize: 8.5 },
    ],
    columnGap: 4,
    margin: [0, 3, 0, 0],
  };
}

function activationTable({ activation, targets }: Sheet): Content {
  const [oneSide, bothSides, targetsWidth] = ACTIVATION_WIDTHS;
  return table(
    [oneSide!, bothSides!, targetsWidth!],
    [17, 17],
    [
      [
        { ...(heading(ACTIVATION_TITLE, GREY, 8.5) as object), colSpan: 2 } as TableCell,
        {},
        heading(TARGETS_TITLE, GREY, 8.5),
      ],
      [
        ...activation.map((option) => checkbox(option.label, option.isChecked)),
        value(targets, targetsWidth!, 17),
      ],
    ],
    5,
  );
}

function productsTable({ rows }: Sheet): Content {
  const header = COLUMNS.map(
    (column): TableCell => ({
      text: column.header,
      fontSize: fitFontSize(column.header, inner(column.width), 24, 7.5),
      alignment: 'center',
      verticalAlignment: 'middle',
    }),
  );
  // As on paper, the row number sits at the top centre of its box.
  const body = rows.map(([number, ...cells]) => [
    { text: number, fontSize: 7, alignment: 'center', margin: [0, 3, 0, 0] } as TableCell,
    ...cells.map((text, index) => value(text, COLUMNS[index + 1]!.width, 25, 8, 'center')),
  ]);
  return table(
    COLUMNS.map((column) => column.width),
    Array<number>(rows.length + 1).fill(26),
    [header, ...body],
    11,
  );
}

function signature({ title, svg }: Sheet['signatures'][number]) {
  const drawing: Content = svg
    ? { svg, fit: [SIGNATURE_WIDTH, SIGNATURE_HEIGHT], alignment: 'center' }
    : { canvas: [{ type: 'rect', x: 0, y: 0, w: 1, h: SIGNATURE_HEIGHT, lineColor: '#ffffff' }] };
  return {
    width: SIGNATURE_WIDTH,
    stack: [
      { text: title, bold: true, fontSize: 9 },
      drawing,
      {
        canvas: [
          { type: 'line' as const, x1: 0, y1: 1, x2: SIGNATURE_WIDTH, y2: 1, lineWidth: BORDER },
        ],
      },
    ],
  };
}

export function buildSheetDocument(sheet: Sheet): TDocumentDefinitions {
  const [applicator, technician] = sheet.signatures;
  return {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [SIDE_MARGIN, 18, SIDE_MARGIN, 14],
    defaultStyle: { font: 'Montserrat', color: INK, lineHeight: 1 },
    content: [
      table([SHEET_WIDTH], [20, 16], [[heading(SHEET_TITLE, DARK, 12.5)], [' ']]),
      infoTable(sheet),
      activationTable(sheet),
      productsTable(sheet),
      {
        unbreakable: true,
        stack: [
          { text: SHEET_NOTES.map((note) => `· ${note}`).join('\n'), fontSize: 8.5, margin: [0, 5, 0, 10] },
          {
            columns: [signature(applicator!), { width: SIGNATURE_GAP, text: '' }, signature(technician!)],
          },
        ],
      },
    ],
  };
}
