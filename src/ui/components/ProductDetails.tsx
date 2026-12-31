import { Icon } from './Icon';
import type { Application } from '../../domain/application';
import { formatDate } from '../../domain/formatDate';
import { OPTIONAL_FIELDS } from '../../domain/optionalFields';
import { formatNumber } from '../formatNumber';
import { OPTIONAL_LABELS } from '../optionalLabels';

export function ProductDetails({ item }: { item: Application }) {
  return (
    <>
      <strong>{item.commercialName}</strong>
      <span>
        <Icon name="flask" />
        {item.activeIngredient}
      </span>
      <span>
        <Icon name="drop" />
        Dosagem: {formatNumber(item.dosage)} {item.unit}
      </span>
      <span>
        <Icon name="calendar" />
        Data: {formatDate(item.date)}
      </span>
      <span>
        <Icon name="tank" />
        Bombas: {formatNumber(item.tankLoads)}
      </span>
      {OPTIONAL_FIELDS.map((field) => {
        const value = item[field];
        return value === null ? null : (
          <span key={field}>
            {OPTIONAL_LABELS[field]}: {typeof value === 'number' ? formatNumber(value) : value}
          </span>
        );
      })}
    </>
  );
}
