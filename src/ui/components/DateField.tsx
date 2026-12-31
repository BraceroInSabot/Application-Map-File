import { Icon } from './Icon';
import { formatDate } from '../../domain/formatDate';

interface DateFieldProps {
  id: string;
  label: string;
  value: string | null;
  error?: string;
  /** Limits offered by the native picker. */
  min?: string | null;
  max?: string | null;
  onChange: (isoDate: string | null) => void;
}

export function DateField({ id, label, value, error, min, max, onChange }: DateFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label htmlFor={id}>
        <Icon name="calendar" />
        {label}
      </label>
      <input
        id={id}
        type="date"
        min={min ?? undefined}
        max={max ?? undefined}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || null)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {/* The native picker follows the phone's locale, so the date is repeated as dd/mm/yyyy. */}
      {value && <p className="field-note">{formatDate(value)}</p>}
      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
