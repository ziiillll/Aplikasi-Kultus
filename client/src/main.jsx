import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import '@fontsource-variable/caveat';
import './styles.css';
import './unslop.css';
import App from './App.jsx';
import { AppProvider } from './ctx.jsx';

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
createRoot(document.getElementById('root')).render(<AppProvider><App /></AppProvider>);
