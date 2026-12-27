import { Component, type ErrorInfo, type ReactNode } from 'react';
import { parseFriendlyError } from '../lib/firebase.ts';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: parseFriendlyError(error),
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught UI error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-6 text-zinc-900 dark:bg-[#0A0A0B] dark:text-zinc-100">
          <div className="w-full max-w-md border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-[#131316]">
            <h1 className="font-display text-xl font-semibold">Something interrupted this view</h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {this.state.errorMessage || 'An unexpected error occurred while loading the store.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
