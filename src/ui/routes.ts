export const ROUTES = {
  home: '#',
  catalogs: '#/cadastros',
  record: '#/ficha',
  review: '#/ficha/revisao',
  products: '#/ficha/produtos',
  newProduct: '#/ficha/produtos/novo',
} as const;

export const productRoute = (id: number) => `${ROUTES.products}/${id}`;
