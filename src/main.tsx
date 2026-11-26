import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ThemeProvider } from './theme/ThemeContext';
import { startAuthDeepLinkListener } from './lib/authDeepLink';
import './index.css';

// Opens the app when the confirmation link from the email is tapped.
startAuthDeepLinkListener();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
