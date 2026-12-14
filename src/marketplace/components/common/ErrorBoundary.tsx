import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  sectionName?: string;
  resetKey?: string;
  onReturnHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[CHOP ErrorBoundary${this.props.sectionName ? `: ${this.props.sectionName}` : ''}]`, error, info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isDev = import.meta.env.DEV;

    return (
      <div
        role="alert"
        className="min-h-[55vh] flex items-center justify-center px-4 py-14 bg-[var(--chop-bg)] text-[var(--chop-text-body)]"
      >
        <div className="max-w-lg w-full bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-6 sm:p-8 shadow-sm text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#C45B3A] block">
              {this.props.sectionName || 'CHOP Marketplace'}
            </span>
            <h2 className="font-display text-xl font-black text-[var(--chop-text)]">
              Something went wrong loading this view
            </h2>
            <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
              We prevented a blank screen so you can retry or return safely to the CHOP marketplace.
            </p>
          </div>

          {isDev && this.state.error && (
            <pre className="text-left text-[11px] font-mono bg-[var(--chop-bg)] border border-[var(--chop-border)] rounded-2xl p-3 overflow-x-auto text-red-700 dark:text-red-300 max-h-40">
              {this.state.error.message}
            </pre>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Try Again</span>
            </button>

            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onReturnHome) {
                  this.props.onReturnHome();
                } else if (typeof window !== 'undefined') {
                  window.location.assign('/');
                }
              }}
              className="py-2.5 px-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Return to Marketplace</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
