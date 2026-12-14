import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './sources';
import { AppProvider } from './state/AppContext';
import { App } from './App';
import { initStore } from './data/store';
import './styles.css';

// El service worker no está disponible en todos los entornos (por ejemplo, en un marco con restricciones).
try {
  registerSW({ immediate: true });
} catch {
  /* sin modo offline */
}

initStore().then(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>
));
