import { Icon } from './Icon';
import { useState, type FormEvent } from 'react';
import type { SaveResult } from '../../application/catalog';
import type { CatalogNameProblem } from '../../domain/catalogItem';

const PROBLEM_MESSAGES: Record<CatalogNameProblem, string> = {
  empty: 'Informe um nome.',
  duplicate: 'Já existe um cadastro com esse nome.',
};
const SAVE_FAILED_MESSAGE = 'Não foi possível salvar. Tente novamente.';

interface CatalogFormProps {
  noun: string;
  initialName?: string;
  initialIsDefault?: boolean;
  onSave: (values: { name: string; isDefault: boolean }) => Promise<SaveResult>;
  onCancel: () => void;
}

export function CatalogForm({
  noun,
  initialName = '',
  initialIsDefault = false,
  onSave,
  onCancel,
}: CatalogFormProps) {
  const [name, setName] = useState(initialName);
  const [isDefault, setIsDefault] = useState(initialIsDefault);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    try {
      const result = await onSave({ name, isDefault });
      if (!result.saved) setError(PROBLEM_MESSAGES[result.problem]);
    } catch (failure) {
      console.error(failure);
      setError(SAVE_FAILED_MESSAGE);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="catalog-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="catalog-name">Nome do cadastro ({noun})</label>
      <input
        id="catalog-name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError(null);
        }}
        aria-invalid={error !== null}
        aria-describedby={error ? 'catalog-error' : undefined}
        autoComplete="off"
        autoCapitalize="words"
        autoFocus
      />
      {error && (
        <p id="catalog-error" className="form-error" role="alert">
          {error}
        </p>
      )}
      <label className="checkbox">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(event) => setIsDefault(event.target.checked)}
        />
        Usar como padrão nas novas fichas
      </label>
      <button type="submit" className="button-primary" disabled={isSaving}>
        <Icon name="check" />
        Salvar
      </button>
      <button type="button" className="button-secondary" onClick={onCancel}>
        <Icon name="close" />
        Cancelar
      </button>
    </form>
  );
}
