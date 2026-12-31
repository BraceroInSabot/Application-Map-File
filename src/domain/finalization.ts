import { isPeriodValid, isWithinPeriod, type SprayRecordDraft } from './sprayRecord';

export type Pendency =
  | 'producer'
  | 'property'
  | 'crop'
  | 'startDate'
  | 'endDate'
  | 'period'
  | 'applications';

/** What still prevents a record from being finalized (US-05). Signatures are not required. */
export function findPendencies(draft: SprayRecordDraft): Pendency[] {
  const pendencies: Pendency[] = (
    ['producer', 'property', 'crop', 'startDate', 'endDate'] as const
  ).filter((field) => !draft[field]);
  if (!isPeriodValid(draft)) pendencies.push('period');
  if (draft.applications.length === 0) pendencies.push('applications');
  return pendencies;
}

/** Products dated outside the period only warn: they do not block finalization. */
export function findOutOfPeriod(draft: SprayRecordDraft) {
  return draft.applications.filter((item) => !isWithinPeriod(item.date, draft));
}
