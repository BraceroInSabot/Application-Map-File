export const ROUTES = {
  home: '#',
  catalogs: '#/cadastros',
  backup: '#/backup',
  record: '#/ficha',
  review: '#/ficha/revisao',
  pdf: '#/ficha/pdf',
  signature: '#/ficha/assinatura',
  products: '#/ficha/produtos',
  newProduct: '#/ficha/produtos/novo',
} as const;

export const productRoute = (id: number) => `${ROUTES.products}/${id}`;

export const signatureRoute = (role: string) => `${ROUTES.signature}/${role}`;
