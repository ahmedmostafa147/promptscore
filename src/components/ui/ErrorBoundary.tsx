'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Shown when a descendant throws. Supplied by the caller so this stays translation-free. */
  title: string;
  retryLabel: string;
}

interface State {
  hasError: boolean;
}

/** Contains render-time failures in one subtree instead of blanking the page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="glass-card rounded-2xl p-6 text-center flex flex-col items-center gap-4">
        <p className="text-on-surface">{this.props.title}</p>
        <button
          type="button"
          onClick={() => this.setState({ hasError: false })}
          className="bg-primary text-on-primary px-5 py-2 rounded-lg font-bold"
        >
          {this.props.retryLabel}
        </button>
      </div>
    );
  }
}
