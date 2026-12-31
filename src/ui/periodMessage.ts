import { formatDate } from '../domain/formatDate';
import type { Period } from '../domain/sprayRecord';

export function periodMessage({ startDate, endDate }: Period): string {
  if (startDate && endDate) {
    return `A data deve estar entre ${formatDate(startDate)} e ${formatDate(endDate)}.`;
  }
  if (startDate) return `A data não pode ser antes de ${formatDate(startDate)}.`;
  return `A data não pode ser depois de ${formatDate(endDate ?? '')}.`;
}
