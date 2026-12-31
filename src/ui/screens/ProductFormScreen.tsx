import { Icon } from '../components/Icon';
import { useEffect, useState, type FormEvent } from 'react';
import {
  matchProducts,
  type KnownProduct,
  type ProductSuggestions,
} from '../../application/productSuggestions';
import {
  DOSAGE_UNITS,
  EMPTY_APPLICATION_INPUT,
  validateApplication,
  type Application,
  type ApplicationErrors,
  type ApplicationInput,
  type DosageUnit,
} from '../../domain/application';
import { OPTIONAL_FIELDS, type OptionalInput } from '../../domain/optionalFields';
import type { Period } from '../../domain/sprayRecord';
import { DateField } from '../components/DateField';
import { OptionalFields } from '../components/OptionalFields';
import { ScreenHeader } from '../components/ScreenHeader';
import { TextField } from '../components/TextField';
import { formatNumber } from '../formatNumber';
import { periodMessage } from '../periodMessage';
import { ROUTES } from '../routes';

const MESSAGES = {
  required: 'Preencha este campo.',
  notPositive: 'Informe um número maior que zero, com vírgula nos decimais e sem ponto de milhar.',
};

export function toInput(application?: Application): ApplicationInput {
  if (!application) return EMPTY_APPLICATION_INPUT;
  const { commercialName, activeIngredient, dosage, unit, date, tankLoads } = application;
  const optional: OptionalInput = {};
  for (const field of OPTIONAL_FIELDS) {
    const value = application[field];
    if (value !== null) optional[field] = typeof value === 'number' ? formatNumber(value) : value;
  }
  return {
    optional,
    commercialName,
    activeIngredient,
    dosage: formatNumber(dosage),
    unit,
    date,
    tankLoads: formatNumber(tankLoads),
  };
}

interface ProductFormScreenProps {
  products: ProductSuggestions;
  title: string;
  input: ApplicationInput;
  /** The application date must fall inside the record period. */
  period: Period;
  onChange: (input: ApplicationInput) => void;
  onSave: (application: Omit<Application, 'id'>) => void;
  onCancel: () => void;
}

/** T05: the required fields of one applied product (US-03). */
export function ProductFormScreen(props: ProductFormScreenProps) {
  const { products, title, input, period, onChange, onSave, onCancel } = props;
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [known, setKnown] = useState<KnownProduct[]>([]);
  const [isChoosing, setIsChoosing] = useState(false);

  useEffect(() => {
    // Suggestions are a convenience: the form works without them.
    products.list().then(setKnown).catch(console.error);
  }, [products]);

  function set(field: Exclude<keyof ApplicationInput, 'optional'>, value: string) {
    onChange({ ...input, [field]: value });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = validateApplication(input, period);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    products.remember(result.application).catch(console.error);
    onSave(result.application);
  }

  const message = (field: keyof ApplicationErrors) => {
    const problem = errors[field];
    if (!problem) return undefined;
    return problem === 'outsidePeriod' ? periodMessage(period) : MESSAGES[problem];
  };
  const suggestions = isChoosing ? matchProducts(known, input.commercialName) : [];

  return (
    <div className="screen">
      <ScreenHeader title={title} backHref={ROUTES.products} />

      <form className="screen-content fields" onSubmit={handleSubmit} noValidate>
        <TextField
          id="commercial-name"
          label="Nome comercial"
          icon="tag"
          value={input.commercialName}
          error={message('commercialName')}
          onChange={(value) => {
            set('commercialName', value);
            setIsChoosing(true);
          }}
        >
          {suggestions.length > 0 && (
            <ul className="suggestions" aria-label="Produtos já registrados">
              {suggestions.map((product) => (
                <li key={product.commercialName}>
                  <button
                    type="button"
                    onClick={() => {
                      // Only the name and ingredient: the dosage is always typed.
                      onChange({ ...input, ...product });
                      setErrors({});
                      setIsChoosing(false);
                    }}
                  >
                    <strong>{product.commercialName}</strong>
                    <span>{product.activeIngredient}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </TextField>
        <TextField
          id="active-ingredient"
          label="Princípio ativo"
          icon="flask"
          value={input.activeIngredient}
          error={message('activeIngredient')}
          onChange={(value) => set('activeIngredient', value)}
        />
        <TextField
          id="dosage"
          label="Dosagem"
          icon="drop"
          inputMode="decimal"
          value={input.dosage}
          error={message('dosage')}
          onChange={(value) => set('dosage', value)}
        />
        <div className="field">
          <label htmlFor="unit">
            <Icon name="ruler" />
            Unidade da dosagem
          </label>
          <select
            id="unit"
            value={input.unit}
            onChange={(event) => set('unit', event.target.value as DosageUnit | '')}
            aria-invalid={Boolean(errors.unit)}
          >
            <option value="">Selecione</option>
            {DOSAGE_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
          {errors.unit && (
            <p className="form-error" role="alert">
              {message('unit')}
            </p>
          )}
        </div>
        <DateField
          id="application-date"
          label="Data da aplicação"
          value={input.date || null}
          error={message('date')}
          min={period.startDate}
          max={period.endDate}
          onChange={(date) => set('date', date ?? '')}
        />
        <TextField
          id="tank-loads"
          label="Nº de bombas"
          icon="tank"
          inputMode="decimal"
          value={input.tankLoads}
          error={message('tankLoads')}
          onChange={(value) => set('tankLoads', value)}
        />
        <OptionalFields
          values={input.optional}
          areaError={message('areaHectares')}
          onChange={(optional) => {
            onChange({ ...input, optional });
            setErrors((current) => ({ ...current, areaHectares: undefined }));
          }}
        />
        <button type="submit" className="button-primary">
          <Icon name="check" />
          Salvar produto
        </button>
        <button type="button" className="button-secondary" onClick={onCancel}>
          <Icon name="close" />
          Cancelar
        </button>
      </form>
    </div>
  );
}
