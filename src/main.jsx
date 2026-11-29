import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import DevicePreview from './components/DevicePreview.jsx';
import AuthGate from './components/AuthGate.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DevicePreview><AuthGate>{({ identity, onLogout }) => <App key={identity.id} owner={identity.id} identity={identity} onLogout={onLogout} />}</AuthGate></DevicePreview>
  </React.StrictMode>,
);
