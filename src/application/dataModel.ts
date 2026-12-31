import type { KnownProduct } from './productSuggestions';
import type { SavedRecord } from './sprayRecords';
import { DOSAGE_UNITS } from '../domain/application';
import { CATALOG_TYPES, type CatalogItem } from '../domain/catalogItem';
import { OPTIONAL_FIELDS } from '../domain/optionalFields';
import { SIGNATURE_ROLES } from '../domain/signature';

/** Everything the user has stored; what a backup file carries. */
export interface AppData {
  catalogItems: CatalogItem[];
  knownProducts: KnownProduct[];
  records: SavedRecord[];
}

/**
 * Version of the data model below. Raise it whenever a key is added or changed, so that
 * stored data and older backup files are brought up to date. Keys are never deleted.
 */
export const DATA_VERSION = 1;

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Adds the missing keys of the model and keeps every existing one, known or not. */
const complete = (value: unknown, model: Json): unknown =>
  isObject(value) ? { ...structuredClone(model), ...value } : value;

const completeEach = (list: unknown, completeItem: (item: unknown) => unknown): unknown =>
  Array.isArray(list) ? list.map(completeItem) : list;

const APPLICATION_MODEL: Json = Object.fromEntries(OPTIONAL_FIELDS.map((field) => [field, null]));

const RECORD_MODEL: Json = {
  producer: null,
  property: null,
  crop: null,
  operator: null,
  startDate: null,
  endDate: null,
  targets: null,
  isOneSideActive: false,
  isBothSidesActive: false,
  applications: [],
  signatures: {},
};

function upgradeSavedRecord(saved: unknown): unknown {
  const filled = complete(saved, { unsavedProduct: null });
  if (!isObject(filled)) return filled;

  const record = complete(filled.record, RECORD_MODEL);
  if (!isObject(record)) return filled;

  const applications = completeEach(record.applications, (item) => complete(item, APPLICATION_MODEL));
  return { ...filled, record: { ...record, applications } };
}

/** Brings stored data or an older backup up to the current model. */
export function upgradeData(data: Json): Json {
  return {
    ...data,
    catalogItems: completeEach(data.catalogItems, (item) => complete(item, { isDefault: false })),
    records: completeEach(data.records, upgradeSavedRecord),
    knownProducts: data.knownProducts,
  };
}

type Check = (value: unknown) => boolean;

const isText: Check = (value) => typeof value === 'string';
const isTextOrNull: Check = (value) => value === null || isText(value);
const isNumber: Check = (value) => typeof value === 'number' && Number.isFinite(value);
const isFlag: Check = (value) => typeof value === 'boolean';
const isDate: Check = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isOneOf =
  (options: readonly string[]): Check =>
  (value) =>
    typeof value === 'string' && options.includes(value);
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const shape =
  (checks: Record<string, Check>): Check =>
  (value) =>
    isObject(value) && Object.entries(checks).every(([key, check]) => check(value[key]));

const isPoint: Check = (value) => Array.isArray(value) && value.length === 2 && value.every(isNumber);
const isSignatures: Check = (value) =>
  isObject(value) &&
  SIGNATURE_ROLES.every((role) => value[role] === undefined || listOf(listOf(isPoint))(value[role]));

const isApplication = shape({
  id: isNumber,
  commercialName: isText,
  activeIngredient: isText,
  dosage: isNumber,
  unit: isOneOf(DOSAGE_UNITS),
  date: isDate,
  tankLoads: isNumber,
  plots: isTextOrNull,
  areaHectares: (value) => value === null || isNumber(value),
  sprayVolume: isTextOrNull,
  flowRate: isTextOrNull,
  speed: isTextOrNull,
  prescriptionNumber: isTextOrNull,
  notes: isTextOrNull,
});

const isRecord = shape({
  id: isText,
  status: isOneOf(['draft', 'finalized']),
  producer: isTextOrNull,
  property: isTextOrNull,
  crop: isTextOrNull,
  operator: isTextOrNull,
  startDate: (value) => value === null || value === '' || isDate(value),
  endDate: (value) => value === null || value === '' || isDate(value),
  targets: isTextOrNull,
  isOneSideActive: isFlag,
  isBothSidesActive: isFlag,
  applications: listOf(isApplication),
  signatures: isSignatures,
});

const isUnsavedProduct: Check = (value) =>
  value === null ||
  shape({
    route: isText,
    input: shape({
      commercialName: isText,
      activeIngredient: isText,
      dosage: isText,
      unit: isText,
      date: isText,
      tankLoads: isText,
      optional: (optional) => isObject(optional) && Object.values(optional).every(isText),
    }),
  })(value);

const isAppData = shape({
  catalogItems: listOf(
    shape({ id: isNumber, type: isOneOf(CATALOG_TYPES), name: isText, isDefault: isFlag }),
  ),
  knownProducts: listOf(shape({ commercialName: isText, activeIngredient: isText })),
  records: listOf(shape({ record: isRecord, unsavedProduct: isUnsavedProduct })),
});

export const isValidData = (data: unknown): data is AppData => isAppData(data);
