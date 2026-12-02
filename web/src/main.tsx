import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { applyAppearanceToDocument, readCachedAppearance } from './domain/theme';
import './index.css';

// Synchronously apply cached theme before first paint to avoid color flash
applyAppearanceToDocument(readCachedAppearance());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
