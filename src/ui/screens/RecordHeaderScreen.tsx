import type { Catalog } from '../../application/catalog';
import { isPeriodValid, type SprayRecordDraft } from '../../domain/sprayRecord';
import { CatalogSelect } from '../components/CatalogSelect';
import { DateField } from '../components/DateField';
import { ScreenHeader } from '../components/ScreenHeader';
import { ROUTES } from '../routes';

const ACTIVATION_OPTIONS = [
  { field: 'isOneSideActive', label: 'Unilateral - um lado acionado' },
  { field: 'isBothSidesActive', label: 'Bilateral - dois lados acionados' },
] as const;

const INVALID_PERIOD_MESSAGE = 'O término não pode ser antes do início.';

interface RecordHeaderScreenProps {
  catalog: Catalog;
  draft: SprayRecordDraft;
  onChange: (changes: Partial<SprayRecordDraft>) => void;
}

/** T03: header of a record (US-02). */
export function RecordHeaderScreen({ catalog, draft, onChange }: RecordHeaderScreenProps) {
  const periodError = isPeriodValid(draft) ? undefined : INVALID_PERIOD_MESSAGE;

  return (
    <div className="screen">
      <ScreenHeader title="Nova ficha" backHref={ROUTES.home} />

      <main className="screen-content fields">
        {(['producer', 'property', 'crop', 'operator'] as const).map((type) => (
          <CatalogSelect
            key={type}
            catalog={catalog}
            type={type}
            value={draft[type]}
            isOptional={type === 'operator'}
            onChange={(name) => onChange({ [type]: name })}
          />
        ))}
        <DateField
          id="start-date"
          label="Início"
          value={draft.startDate}
          onChange={(startDate) => onChange({ startDate })}
        />
        <DateField
          id="end-date"
          label="Término"
          value={draft.endDate}
          error={periodError}
          onChange={(endDate) => onChange({ endDate })}
        />
        <fieldset className="options">
          <legend>Acionamento do pulverizador</legend>
          {ACTIVATION_OPTIONS.map(({ field, label }) => (
            <label key={field} className="checkbox">
              <input
                type="checkbox"
                checked={draft[field]}
                onChange={(event) => onChange({ [field]: event.target.checked })}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <div className="field">
          <label htmlFor="targets">Pragas / doenças / alvos (opcional)</label>
          <textarea
            id="targets"
            rows={3}
            value={draft.targets ?? ''}
            onChange={(event) => onChange({ targets: event.target.value || null })}
          />
        </div>
      </main>

      <footer className="screen-actions">
        <button
          type="button"
          className="button-primary"
          disabled={Boolean(periodError)}
          onClick={() => {
            window.location.hash = ROUTES.products;
          }}
        >
          Avançar
        </button>
      </footer>
    </div>
  );
}
