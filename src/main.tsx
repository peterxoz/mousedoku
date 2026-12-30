import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles/v3-polish.css';
import './styles/v4-home-fx.css';
import './styles/v4-board-fx.css';
import './styles/v4-screens-fx.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
