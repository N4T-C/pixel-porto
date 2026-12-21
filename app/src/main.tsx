import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { diagnosticsStore } from './diagnostics/diagnosticsStore';
import { DiagnosticsErrorBoundary } from './diagnostics/DiagnosticsErrorBoundary';
import './index.css';

// Removable stateless diagnostics hooks (resets cleanly on every launch)
diagnosticsStore.installGlobalHooks();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DiagnosticsErrorBoundary>
      <App />
    </DiagnosticsErrorBoundary>
  </StrictMode>
);
