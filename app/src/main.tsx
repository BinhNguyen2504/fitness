import { createRoot } from 'react-dom/client';
import { run } from './app.ts';
import './style.css';
import { App } from './ui/App.tsx';

const root = createRoot(document.getElementById('app')!);
if (import.meta.env.MODE === 'connected') {
  void import('./ui/ConnectedApp.tsx').then(({ ConnectedApp }) => root.render(<ConnectedApp />));
} else {
  run();
  root.render(<App />);
}
