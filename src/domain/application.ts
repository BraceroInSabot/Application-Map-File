import { isWithinPeriod, type Period } from './sprayRecord';

/** A product applied in a record (US-03). */
export const MAX_APPLICATIONS = 10;

/** Proposed units, still to be confirmed with the owner. */
export const DOSAGE_UNITS = ['L', 'mL', 'kg', 'g'] as const;

export type DosageUnit = (typeof DOSAGE_UNITS)[number];

export interface Application {
  id: number;
  commercialName: string;
  activeIngredient: string;
  dosage: number;
  unit: DosageUnit;
  /** ISO `yyyy-mm-dd`. */
  date: string;
  tankLoads: number;
}

/** What the user has typed so far. */
export interface ApplicationInput {
  commercialName: string;
  activeIngredient: string;
  dosage: string;
  unit: DosageUnit | '';
  date: string;
  tankLoads: string;
}

export const EMPTY_APPLICATION_INPUT: ApplicationInput = {
  commercialName: '',
  activeIngredient: '',
  dosage: '',
  unit: '',
  date: '',
  tankLoads: '',
};

export type ApplicationErrors = Partial<Record<keyof ApplicationInput, 'required' | 'notPositive' | 'outsidePeriod'>>;

export type ApplicationResult =
  | { valid: true; application: Omit<Application, 'id'> }
  | { valid: false; errors: ApplicationErrors };

/**
 * Reads a positive number typed with a decimal comma or dot. A dot followed by three
 * digits is refused: "1.000" would otherwise be read as 1 instead of one thousand.
 */
export function parsePositiveNumber(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+([.,]\d+)?$/.test(trimmed) || /\.\d{3}$/.test(trimmed)) return null;
  const value = Number(trimmed.replace(',', '.'));
  return value > 0 ? value : null;
}

export function validateApplication(input: ApplicationInput, period: Period): ApplicationResult {
  const commercialName = input.commercialName.trim();
  const activeIngredient = input.activeIngredient.trim();
  const dosage = parsePositiveNumber(input.dosage);
  const tankLoads = parsePositiveNumber(input.tankLoads);
  const { unit, date } = input;
  const isDateAllowed = isWithinPeriod(date, period);

  if (commercialName && activeIngredient && dosage && unit && date && isDateAllowed && tankLoads) {
    return {
      valid: true,
      application: { commercialName, activeIngredient, dosage, unit, date, tankLoads },
    };
  }

  const errors: ApplicationErrors = {};
  if (!commercialName) errors.commercialName = 'required';
  if (!activeIngredient) errors.activeIngredient = 'required';
  if (!dosage) errors.dosage = input.dosage.trim() ? 'notPositive' : 'required';
  if (!unit) errors.unit = 'required';
  if (!date) errors.date = 'required';
  else if (!isDateAllowed) errors.date = 'outsidePeriod';
  if (!tankLoads) errors.tankLoads = input.tankLoads.trim() ? 'notPositive' : 'required';
  return { valid: false, errors };
}

/** Adds the application, or replaces the one with the same id. The limit applies to additions. */
export function saveApplication(
  list: readonly Application[],
  application: Omit<Application, 'id'>,
  id?: number,
): Application[] {
  if (id !== undefined && list.some((item) => item.id === id)) {
    return list.map((item) => (item.id === id ? { ...application, id } : item));
  }
  if (list.length >= MAX_APPLICATIONS) return [...list];
  const nextId = Math.max(0, ...list.map((item) => item.id)) + 1;
  return [...list, { ...application, id: nextId }];
}
