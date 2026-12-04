import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { pwaService } from './services/pwa';

if (import.meta.env.PROD) {
  pwaService.registerServiceWorker();
}

createRoot(document.getElementById('root')!).render(<App />);
