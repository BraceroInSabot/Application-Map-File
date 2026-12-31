import { MAX_APPLICATIONS, type Application } from '../domain/application';
import { formatDate } from '../domain/formatDate';
import { SIGNATURE_ROLES, type SignatureRole } from '../domain/signature';
import type { SprayRecord } from '../domain/sprayRecord';
import { signatureSvg } from './signatureSvg';

/**
 * The client's paper form, as data. The PDF and its on-screen preview are both
 * drawn from here, so they always show the same labels, values and proportions.
 * Widths are in points over `SHEET_WIDTH`.
 */
export const SHEET_WIDTH = 784;
export const PAGE_WIDTH = 842;

export const SHEET_TITLE = 'FICHA DE PULVERIZAÇÃO - CITRICULTURA';
export const ACTIVATION_TITLE = 'Tipo de acionamento do pulverizador';
export const TARGETS_TITLE = 'Pragas / doenças / alvos';

export const INFO_WIDTHS = [84, 181, 93, 163, 110, 153];
export const ACTIVATION_WIDTHS = [198, 198, 388];

export const COLUMNS = [
  { header: 'Nº', width: 22 },
  { header: 'Produtos / nome\ncomercial', width: 73 },
  { header: 'Princípio\nativo', width: 62 },
  { header: 'Dosagem', width: 50 },
  { header: 'Data', width: 54 },
  { header: 'Nº de\nbombas', width: 61 },
  { header: 'Talhões', width: 51 },
  { header: 'Área (ha)', width: 53 },
  { header: 'Volume de\ncalda', width: 53 },
  { header: 'Vazão', width: 47 },
  { header: 'Velocidade', width: 60 },
  { header: 'Receituário\nNº', width: 60 },
  { header: 'Observações', width: 138 },
];

export const SHEET_NOTES = [
  'Registrar produto comercial e princípio ativo.',
  'Registrar a dosagem conforme receituário agronômico, rótulo e bula.',
  'Vincular número do receituário ao registro da aplicação.',
  'Registrar talhões, área, data e informações operacionais para rastreabilidade.',
  'Para adubos foliares, registrar o elemento químico/composição conforme orientação técnica',
];

export const SIGNATURE_TITLES: Record<SignatureRole, string> = {
  applicator: 'Responsável pela aplicação',
  technician: 'Responsável técnico / conferência',
};

export interface Sheet {
  /** Rows of label/value pairs: three pairs per row. */
  info: [string, string][][];
  activation: { label: string; isChecked: boolean }[];
  targets: string;
  /** Always `MAX_APPLICATIONS` rows, one cell per column. */
  rows: string[][];
  /** A signature without a drawing is printed as a blank line. */
  signatures: { title: string; svg: string | null }[];
}

const formatValue = (value: string | number | null) =>
  value === null ? '' : typeof value === 'number' ? value.toLocaleString('pt-BR') : value;

const showDate = (date: string | null) => (date ? formatDate(date) : '');

function toCells(item: Application): string[] {
  return [
    item.commercialName,
    item.activeIngredient,
    `${formatValue(item.dosage)} ${item.unit}`,
    formatDate(item.date),
    formatValue(item.tankLoads),
    formatValue(item.plots),
    formatValue(item.areaHectares),
    formatValue(item.sprayVolume),
    formatValue(item.flowRate),
    formatValue(item.speed),
    formatValue(item.prescriptionNumber),
    formatValue(item.notes),
  ];
}

export function buildSheet(record: SprayRecord): Sheet {
  const blankRow = Array<string>(COLUMNS.length - 1).fill('');

  return {
    // The sprayer model, tractor model and gear are not recorded by the app:
    // their labels are printed blank so that the sheet matches the paper form.
    info: [
      [
        ['Produtor:', record.producer ?? ''],
        ['Propriedade:', record.property ?? ''],
        ['Operador:', record.operator ?? ''],
      ],
      [
        ['Data de início:', showDate(record.startDate)],
        ['Data de termino:', showDate(record.endDate)],
        ['Modelo do trator:', ''],
      ],
      [
        ['Produção:', record.crop ?? ''],
        ['Modelo do\npulverizador:', ''],
        ['Marcha trabalhada:', ''],
      ],
    ],
    activation: [
      { label: 'Unilateral - um lado acionado', isChecked: record.isOneSideActive },
      { label: 'Bilateral - dois lados acionados', isChecked: record.isBothSidesActive },
    ],
    targets: record.targets ?? '',
    rows: Array.from({ length: MAX_APPLICATIONS }, (_, index) => {
      const item = record.applications[index];
      return [String(index + 1), ...(item ? toCells(item) : blankRow)];
    }),
    signatures: SIGNATURE_ROLES.map((role) => {
      const signature = record.signatures?.[role];
      return { title: SIGNATURE_TITLES[role], svg: signature ? signatureSvg(signature) : null };
    }),
  };
}

const slug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** ficha-propriedade-aaaa-mm-dd.pdf (US-08). */
export function sheetFileName({ property, startDate }: SprayRecord): string {
  return ['ficha', slug(property ?? ''), startDate].filter(Boolean).join('-') + '.pdf';
}
