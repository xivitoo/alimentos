import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker
      .register(swUrl, {scope: import.meta.env.BASE_URL})
      .catch(() => {
        // Silent fail if service worker registration is blocked in sandboxed preview
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
