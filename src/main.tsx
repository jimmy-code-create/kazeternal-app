import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource-variable/fraunces';
import './styles/global.css';
import './styles/pages.css';
import App from './App';

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
