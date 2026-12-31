/** A product typed before. It never carries a dosage. */
export interface KnownProduct {
  commercialName: string;
  activeIngredient: string;
}

export interface KnownProductRepository {
  list(): Promise<KnownProduct[]>;
  remember(product: KnownProduct): Promise<void>;
}

const MAX_SUGGESTIONS = 5;
const comparable = (text: string) => text.trim().toLocaleLowerCase('pt-BR');

export function createProductSuggestions(repository: KnownProductRepository) {
  return {
    list: () => repository.list(),
    remember: ({ commercialName, activeIngredient }: KnownProduct) =>
      repository.remember({ commercialName, activeIngredient }),
  };
}

export type ProductSuggestions = ReturnType<typeof createProductSuggestions>;

/** Known products whose name contains what was typed. */
export function matchProducts(products: readonly KnownProduct[], typed: string): KnownProduct[] {
  const term = comparable(typed);
  if (!term) return [];
  return products
    .filter((product) => comparable(product.commercialName).includes(term))
    .slice(0, MAX_SUGGESTIONS);
}
