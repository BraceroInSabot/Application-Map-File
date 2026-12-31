import type { Application } from '../../domain/application';
import { formatDate } from '../../domain/formatDate';
import { OPTIONAL_FIELDS } from '../../domain/optionalFields';
import { formatNumber } from '../formatNumber';
import { OPTIONAL_LABELS } from '../optionalLabels';

export function ProductDetails({ item }: { item: Application }) {
  return (
    <>
      <strong>{item.commercialName}</strong>
      <span>{item.activeIngredient}</span>
      <span>
        Dosagem: {formatNumber(item.dosage)} {item.unit}
      </span>
      <span>Data: {formatDate(item.date)}</span>
      <span>Bombas: {formatNumber(item.tankLoads)}</span>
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
