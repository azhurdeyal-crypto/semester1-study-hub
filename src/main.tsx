import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import { App } from './App';
import { requestPersistentStorage } from './lib/ink';

// Registered after the page has loaded so it never competes with first paint.
registerSW();
// Ask Safari/Chrome not to clear this site's saved progress and handwriting when space runs low.
requestPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
