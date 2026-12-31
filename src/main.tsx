import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createCatalog } from './application/catalog';
import { createProductSuggestions } from './application/productSuggestions';
import { createSprayRecords } from './application/sprayRecords';
import { createDatabase } from './infrastructure/database';
import { createDexieCatalogRepository } from './infrastructure/dexieCatalogRepository';
import { createDexieKnownProductRepository } from './infrastructure/dexieKnownProductRepository';
import { createDexieSprayRecordRepository } from './infrastructure/dexieSprayRecordRepository';
import { App } from './ui/App';
import './ui/styles/global.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element "#root" was not found.');
}

const database = createDatabase();
const catalog = createCatalog(createDexieCatalogRepository(database));
const products = createProductSuggestions(createDexieKnownProductRepository(database));
const records = createSprayRecords(createDexieSprayRecordRepository(database));

createRoot(root).render(
  <StrictMode>
    <App catalog={catalog} products={products} records={records} />
  </StrictMode>,
);
