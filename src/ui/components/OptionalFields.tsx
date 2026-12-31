import { Icon } from './Icon';
import { useState } from 'react';
import { OPTIONAL_FIELDS, type OptionalField, type OptionalInput } from '../../domain/optionalFields';
import { OPTIONAL_LABELS } from '../optionalLabels';
import { TextField } from './TextField';

/** Fields whose unit is not fixed, so the user writes it with the value. */
const NEEDS_UNIT: ReadonlySet<OptionalField> = new Set(['sprayVolume', 'flowRate', 'speed']);

interface OptionalFieldsProps {
  values: OptionalInput;
  areaError?: string;
  onChange: (values: OptionalInput) => void;
}

export function OptionalFields({ values, areaError, onChange }: OptionalFieldsProps) {
  const [isChoosing, setIsChoosing] = useState(false);
  const [confirming, setConfirming] = useState<OptionalField | null>(null);
  const shown = OPTIONAL_FIELDS.filter((field) => values[field] !== undefined);
  const hidden = OPTIONAL_FIELDS.filter((field) => values[field] === undefined);

  function hide(field: OptionalField) {
    const remaining = { ...values };
    delete remaining[field];
    onChange(remaining);
    setConfirming(null);
  }

  return (
    <>
      {shown.map((field) => {
        const label = OPTIONAL_LABELS[field];
        return (
          <div key={field} className="optional-field">
            <TextField
              id={`optional-${field}`}
              label={label}
              value={values[field] ?? ''}
              error={field === 'areaHectares' ? areaError : undefined}
              inputMode={field === 'areaHectares' ? 'decimal' : 'text'}
              onChange={(value) => onChange({ ...values, [field]: value })}
            >
              {NEEDS_UNIT.has(field) && <p className="field-note">Escreva o valor com a unidade.</p>}
            </TextField>
            {confirming === field ? (
              <div role="group" aria-label={`Confirmar ocultação de ${label}`}>
                <p>Ocultar apaga o que foi preenchido.</p>
                <div className="row-actions">
                  <button type="button" className="button-danger" onClick={() => hide(field)}>
                    <Icon name="trash" />
                    Ocultar e apagar
                  </button>
                  <button type="button" className="button-secondary" onClick={() => setConfirming(null)}>
                    <Icon name="close" />
                    Manter
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="text-button"
                aria-label={`Ocultar ${label}`}
                onClick={() => (values[field]?.trim() ? setConfirming(field) : hide(field))}
              >
                <Icon name="eyeOff" />
                Ocultar
              </button>
            )}
          </div>
        );
      })}

      {hidden.length > 0 && (
        <div className="field">
          <button
            type="button"
            className="button-secondary"
            aria-expanded={isChoosing}
            onClick={() => setIsChoosing(!isChoosing)}
          >
            <Icon name="plus" />
            Incluir mais campos
          </button>
          {isChoosing && (
            <div className="field-choices">
              {hidden.map((field) => (
                <button
                  key={field}
                  type="button"
                  className="button-secondary"
                  onClick={() => onChange({ ...values, [field]: '' })}
                >
                  {OPTIONAL_LABELS[field]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
