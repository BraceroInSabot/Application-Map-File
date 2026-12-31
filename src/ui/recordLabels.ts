import type { Pendency } from '../domain/finalization';
import { formatDate } from '../domain/formatDate';
import type { RecordStatus, SprayRecordDraft } from '../domain/sprayRecord';
import { ROUTES } from './routes';

export const ACTIVATION_OPTIONS = [
  { field: 'isOneSideActive', label: 'Unilateral - um lado acionado' },
  { field: 'isBothSidesActive', label: 'Bilateral - dois lados acionados' },
] as const;

export const STATUS_LABELS: Record<RecordStatus, string> = {
  draft: 'Rascunho',
  finalized: 'Finalizada',
};

/** What each pendency says, and the screen and field where it is solved. */
export const PENDENCIES: Record<Pendency, { message: string; route: string; fieldId?: string }> = {
  producer: { message: 'Escolha o produtor', route: ROUTES.record, fieldId: 'record-producer' },
  property: { message: 'Escolha a propriedade', route: ROUTES.record, fieldId: 'record-property' },
  crop: { message: 'Escolha a produção', route: ROUTES.record, fieldId: 'record-crop' },
  startDate: { message: 'Informe o início', route: ROUTES.record, fieldId: 'start-date' },
  endDate: { message: 'Informe o término', route: ROUTES.record, fieldId: 'end-date' },
  period: { message: 'O término não pode ser antes do início', route: ROUTES.record, fieldId: 'end-date' },
  applications: { message: 'Adicione pelo menos um produto', route: ROUTES.products },
};

export function formatPeriod({ startDate, endDate }: SprayRecordDraft): string {
  if (!startDate && !endDate) return 'Sem datas';
  const show = (date: string | null) => (date ? formatDate(date) : 'sem data');
  return `${show(startDate)} a ${show(endDate)}`;
}
