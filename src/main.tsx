import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createCatalog } from './application/catalog';
import { createDatabase } from './infrastructure/database';
import { createDexieCatalogRepository } from './infrastructure/dexieCatalogRepository';
import { App } from './ui/App';
import './ui/styles/global.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element "#root" was not found.');
}

const catalog = createCatalog(createDexieCatalogRepository(createDatabase()));

createRoot(root).render(
  <StrictMode>
    <App catalog={catalog} />
  </StrictMode>,
);
