import { createRoot } from 'react-dom/client';
import { run } from './app.ts';
import './style.css';
import { App } from './ui/App.tsx';

run();
createRoot(document.getElementById('app')!).render(<App />);
