import { StrictMode, useEffect } from 'react';
import App from './App';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { StoreProvider } from './lib/store';
import { ThemeProvider } from './lib/theme';
import './index.css';

const TITLE = 'CHOP — Good food. Closer to you. | Ijebu Ode & Ijagun';
const BODY_CLASSES = ['bg-[var(--chop-bg)]', 'text-[var(--chop-text-body)]', 'font-sans', 'selection:bg-[#C45B3A]', 'selection:text-white'];

export default function MarketplaceRoot() {
  useEffect(() => {
    document.title = TITLE;
    document.documentElement.dataset.app = 'market';
    document.body.classList.add(...BODY_CLASSES);
    return () => {
      document.body.classList.remove(...BODY_CLASSES);
      delete document.documentElement.dataset.app;
    };
  }, []);

  return (
    <StrictMode>
      <ErrorBoundary sectionName="CHOP Marketplace">
        <ThemeProvider>
          <StoreProvider>
            <App />
          </StoreProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </StrictMode>
  );
}
