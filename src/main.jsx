import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import MatricesHomework from './MatricesHomework.jsx';
import './styles.css';

const path = window.location.pathname.replace(/\/+$/, '') || '/';
const isMatricesRoute = path === '/matrices-homework' || path === '/host';
const screen = isMatricesRoute ? <MatricesHomework /> : <App />;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>{screen}</React.StrictMode>
);
