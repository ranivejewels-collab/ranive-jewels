import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center bg-ranive-ivory px-6 text-center">
          <p className="section-eyebrow mb-2">RANIVE</p>
          <h1 className="font-serif text-3xl text-ranive-text">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-ranive-muted">
            {this.state.message || 'An unexpected error occurred while rendering this page.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary mt-6"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
