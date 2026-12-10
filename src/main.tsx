import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './app/App';
import { loadPrices } from './services/prices';

// Precios comprobados antes en este móvil.
loadPrices();

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
