import { formatDate } from '../../domain/formatDate';

interface DateFieldProps {
  id: string;
  label: string;
  value: string | null;
  error?: string;
  onChange: (isoDate: string | null) => void;
}

export function DateField({ id, label, value, error, onChange }: DateFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="date"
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
