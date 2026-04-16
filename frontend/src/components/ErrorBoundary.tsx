import React from 'react';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export interface ErrorBoundaryProps {
  children?: React.ReactNode;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ error, errorInfo });
    
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans">
          <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-600" />
            <div className="w-20 h-20 bg-red-900/20 border border-red-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-red-500" size={40} />
            </div>
            <h2 className="text-2xl font-black bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent uppercase tracking-tighter mb-2">System Breach</h2>
            <p className="text-gray-400 mb-8 text-sm leading-relaxed">
              An unexpected error has interrupted the strategy stream. The incident has been logged for tactical review.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-yellow-500 text-black py-3 px-4 rounded-xl hover:bg-yellow-400 transition-all font-black uppercase text-xs flex items-center justify-center gap-2"
              >
                <RefreshCw size={16} />
                Reinitialize System
              </button>
              <button
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                className="w-full bg-transparent border-2 border-gray-800 text-gray-400 py-3 px-4 rounded-xl hover:bg-gray-800 hover:text-white transition-all font-black uppercase text-xs flex items-center justify-center gap-2"
              >
                <ArrowLeft size={16} />
                Attempt Recovery
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-[10px] font-mono text-gray-600 uppercase tracking-widest hover:text-yellow-500 transition-colors">
                  View Technical Intel
                </summary>
                <pre className="mt-2 p-4 bg-black border border-gray-800 rounded-lg text-[10px] text-red-400 font-mono overflow-auto max-h-40">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
