import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HomeScreen } from './ui/screens/HomeScreen';
import './ui/styles/global.css';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Root element "#root" was not found.');
}

createRoot(root).render(
  <StrictMode>
    <HomeScreen />
  </StrictMode>,
);
