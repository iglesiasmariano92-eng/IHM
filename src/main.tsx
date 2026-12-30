import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './sources';
import { AppProvider } from './state/AppContext';
import { App } from './App';
import { initStore, useStore } from './data/store';
import { startSync } from './sync/sync';
import { Welcome } from './screens/Welcome';
import './styles.css';

// El service worker no está disponible en todos los entornos (por ejemplo, en un marco con restricciones).
try {
  registerSW({ immediate: true });
} catch {
  /* sin modo offline */
}

/** Sin pacientes (primer uso) se muestra la bienvenida; después, la app. */
function Root() {
  const { patients } = useStore();
  if (!patients.length) return <Welcome />;
  return (
    <AppProvider>
      <App />
    </AppProvider>
  );
}

initStore().then(() => {
  void startSync();
}).then(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
));
