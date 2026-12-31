import type { KnownProductRepository } from '../application/productSuggestions';
import type { AppDatabase } from './database';

export function createDexieKnownProductRepository(database: AppDatabase): KnownProductRepository {
  return {
    async list() {
      const rows = await database.knownProducts.orderBy('key').toArray();
      return rows.map(({ commercialName, activeIngredient }) => ({ commercialName, activeIngredient }));
    },

    async remember(product) {
      // Keyed by name, so the latest active ingredient typed for it wins.
      const key = product.commercialName.toLocaleLowerCase('pt-BR');
      await database.knownProducts.put({ ...product, key });
    },
  };
}
