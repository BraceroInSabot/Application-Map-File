import { describe, expect, it } from 'vitest';
import {
  MAX_APPLICATIONS,
  parsePositiveNumber,
  saveApplication,
  validateApplication,
  type Application,
} from './application';

const product: Omit<Application, 'id'> = {
  commercialName: 'Produto A',
  activeIngredient: 'Ativo A',
  dosage: 1,
  unit: 'L',
  date: '2026-01-10',
  tankLoads: 2,
};

describe('parsePositiveNumber', () => {
  it.each([
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['200', 200],
    ['0', null],
    ['-1', null],
    ['1.000', null],
    ['abc', null],
  ])('reads "%s" as %s', (text, expected) => {
    expect(parsePositiveNumber(text)).toBe(expected);
  });
});

describe('validateApplication', () => {
  it('reports every missing required field', () => {
    const result = validateApplication({
      commercialName: ' ',
      activeIngredient: '',
      dosage: '',
      unit: '',
      date: '',
      tankLoads: '',
    }, { startDate: null, endDate: null });

    expect(result.valid === false && Object.keys(result.errors)).toHaveLength(6);
  });
});

describe('application date', () => {
  const period = { startDate: '2026-01-10', endDate: '2026-01-20' };
  const input = { ...product, dosage: '1', tankLoads: '2' };

  it.each([
    ['2026-01-09', false],
    ['2026-01-10', true],
    ['2026-01-20', true],
    ['2026-01-21', false],
  ])('%s is accepted: %s', (date, expected) => {
    expect(validateApplication({ ...input, date }, period).valid).toBe(expected);
  });
});

describe('saveApplication', () => {
  it('stops at the limit but still edits', () => {
    let list: Application[] = [];
    for (let index = 0; index < MAX_APPLICATIONS; index += 1) list = saveApplication(list, product);

    expect(saveApplication(list, product)).toHaveLength(MAX_APPLICATIONS);
    expect(saveApplication(list, { ...product, dosage: 3 }, 1)[0]?.dosage).toBe(3);
  });
});
