import type { KnownProduct, KnownProductRepository } from '../application/productSuggestions';
import type { AppDatabase } from './database';

/** Products are keyed by name, so the latest active ingredient typed for one wins. */
export const knownProductKey = ({ commercialName }: KnownProduct) =>
  commercialName.toLocaleLowerCase('pt-BR');

export function createDexieKnownProductRepository(database: AppDatabase): KnownProductRepository {
  return {
    async list() {
      const rows = await database.knownProducts.orderBy('key').toArray();
      return rows.map(({ commercialName, activeIngredient }) => ({ commercialName, activeIngredient }));
    },

    async remember(product) {
      await database.knownProducts.put({ ...product, key: knownProductKey(product) });
    },
  };
}
