import { Icon, type IconName } from './Icon';
import type { ReactNode } from 'react';

interface TextFieldProps {
  id: string;
  label: string;
  icon?: IconName;
  value: string;
  error?: string;
  inputMode?: 'text' | 'decimal';
  onChange: (value: string) => void;
  children?: ReactNode;
}

export function TextField({ id, label, icon, value, error, inputMode = 'text', onChange, children }: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <label htmlFor={id}>
        {icon && <Icon name={icon} />}
        {label}
      </label>
      <input
        id={id}
        value={value}
        inputMode={inputMode}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}
      {children}
    </div>
  );
}
