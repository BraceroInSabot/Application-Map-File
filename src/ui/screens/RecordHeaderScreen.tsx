import { Icon } from '../components/Icon';
import { useEffect } from 'react';
import type { Catalog } from '../../application/catalog';
import { isPeriodValid, type SprayRecordDraft } from '../../domain/sprayRecord';
import { CatalogSelect } from '../components/CatalogSelect';
import { DateField } from '../components/DateField';
import { ScreenHeader } from '../components/ScreenHeader';
import { ACTIVATION_OPTIONS } from '../recordLabels';
import { ROUTES } from '../routes';

const INVALID_PERIOD_MESSAGE = 'O término não pode ser antes do início.';

interface RecordHeaderScreenProps {
  catalog: Catalog;
  draft: SprayRecordDraft;
  focusFieldId: string | null;
  onFocused: () => void;
  onChange: (changes: Partial<SprayRecordDraft>) => void;
}

/** T03: header of a record (US-02). */
export function RecordHeaderScreen(props: RecordHeaderScreenProps) {
  const { catalog, draft, focusFieldId, onFocused, onChange } = props;

  // Takes the user to the field named by a pendency of the review.
  useEffect(() => {
    if (!focusFieldId) return;
    document.getElementById(focusFieldId)?.focus();
    onFocused();
  }, [focusFieldId, onFocused]);

  const periodError = isPeriodValid(draft) ? undefined : INVALID_PERIOD_MESSAGE;

  return (
    <div className="screen">
      <ScreenHeader title="Dados da ficha" backHref={ROUTES.home} />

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
          <legend>
            <Icon name="spray" />
            Acionamento do pulverizador
          </legend>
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
          <label htmlFor="targets">
            <Icon name="bug" />
            Pragas / doenças / alvos (opcional)
          </label>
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
          <Icon name="next" />
        </button>
      </footer>
    </div>
  );
}
