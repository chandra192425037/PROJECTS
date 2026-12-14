import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

console.log('[ExtensionWatch] Initializing SOC Cyber Intelligence Interface...');

try {
  const container = document.getElementById('root');
  if (container) {
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log('[ExtensionWatch] Application mounted successfully.');
  } else {
    console.error('[ExtensionWatch] Root container (#root) not found.');
  }
} catch (err: any) {
  console.error('[ExtensionWatch] Mounting Error:', err);
  const errDiv = document.getElementById('error-display');
  if (errDiv) {
    errDiv.style.display = 'block';
    errDiv.textContent = 'Mount Error: ' + (err?.message || err);
  }
}
