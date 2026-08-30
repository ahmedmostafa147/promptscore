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
      <div className="sheet flex flex-col items-center gap-4 p-6 text-center">
        <p>{this.props.title}</p>
        <button
          type="button"
          onClick={() => this.setState({ hasError: false })}
          className="rounded-mark bg-accent px-5 py-2 font-semibold text-accent-ink"
        >
          {this.props.retryLabel}
        </button>
      </div>
    );
  }
}
