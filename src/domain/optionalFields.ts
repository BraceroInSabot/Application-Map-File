/** Traceability fields of an applied product, filled in only when wanted (US-04). */
export const OPTIONAL_FIELDS = [
  'plots',
  'areaHectares',
  'sprayVolume',
  'flowRate',
  'speed',
  'prescriptionNumber',
  'notes',
] as const;

export type OptionalField = (typeof OPTIONAL_FIELDS)[number];

/**
 * Stored values; an empty field is `null`. Spray volume, flow rate and speed are text
 * because their units are not defined, so they are kept as the user writes them.
 */
export type OptionalValues = Record<Exclude<OptionalField, 'areaHectares'>, string | null> & {
  areaHectares: number | null;
};

/** A key is present while its field is shown on the form. */
export type OptionalInput = Partial<Record<OptionalField, string>>;
