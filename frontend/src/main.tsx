import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ErrorBoundary>
        <ThemeProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#000',
                color: '#FFD700',
                border: '1px solid #FFD700',
                fontWeight: 'bold',
              },
            }}
          />
        </ThemeProvider>
      </ErrorBoundary>
    </React.StrictMode>,
  );

  // Hide the native loading screen once React has rendered
  requestAnimationFrame(() => {
    if (typeof (window as any).__hideLoader === 'function') {
      (window as any).__hideLoader();
    }
  });
  setTimeout(() => {
    if (typeof (window as any).__hideLoader === 'function') {
      (window as any).__hideLoader();
    }
  }, 600);
} else {
  console.error('❌ Root element #root not found in DOM');
}
