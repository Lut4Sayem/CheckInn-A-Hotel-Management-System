import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import './index.css';
import api from './services/api';
import { loadHotelSettings } from './utils/formatCurrency';

// Currency symbol, tax rate and check-in/out times come from admin Settings
loadHotelSettings(api).finally(() => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </AuthProvider>
  </React.StrictMode>
));
