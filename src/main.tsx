import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ApplicationServicesProvider } from './app/services-context';
import { App } from './app/app';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ApplicationServicesProvider>
        <App />
      </ApplicationServicesProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
