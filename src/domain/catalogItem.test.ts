import { describe, expect, it } from 'vitest';
import { findNameProblem, type CatalogItem } from './catalogItem';

const items: CatalogItem[] = [{ id: 1, type: 'property', name: 'Estância Primavera', isDefault: false }];
const draft = (name: string, id?: number) => ({ id, name, type: 'property' as const, isDefault: false });

describe('findNameProblem', () => {
  it.each(['', '   '])('rejects the empty name "%s"', (name) => {
    expect(findNameProblem(draft(name), items)).toBe('empty');
  });

  it('rejects a repeated name, ignoring case and outer spaces', () => {
    expect(findNameProblem(draft('  ESTÂNCIA primavera '), items)).toBe('duplicate');
  });

  it('lets an item keep its own name', () => {
    expect(findNameProblem(draft('Estância Primavera', 1), items)).toBeNull();
  });
});
