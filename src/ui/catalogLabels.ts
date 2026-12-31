import type { CatalogType } from '../domain/catalogItem';
import type { IconName } from './components/Icon';

interface CatalogLabel {
  title: string;
  noun: string;
  empty: string;
}

export const CATALOG_LABELS: Record<CatalogType, CatalogLabel> = {
  producer: { title: 'Produtor', noun: 'produtor', empty: 'Nenhum produtor cadastrado.' },
  property: { title: 'Propriedade', noun: 'propriedade', empty: 'Nenhuma propriedade cadastrada.' },
  crop: { title: 'Produção', noun: 'produção', empty: 'Nenhuma produção cadastrada.' },
  operator: { title: 'Operador', noun: 'operador', empty: 'Nenhum operador cadastrado.' },
};

export const CATALOG_ICONS: Record<CatalogType, IconName> = {
  producer: 'user',
  property: 'pin',
  crop: 'leaf',
  operator: 'operator',
};
