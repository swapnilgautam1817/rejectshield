import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--rs-cream)] p-4 text-[var(--rs-ink)]">
          <div className="w-full max-w-md rounded-[var(--rs-radius-lg)] border border-[var(--rs-cream-border)] bg-[var(--rs-white)] p-7 text-center shadow-[var(--rs-shadow-card)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--rs-radius-pill)] bg-[var(--rs-danger-soft)] text-[var(--rs-danger-ink)]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="font-serif-display mt-4 text-2xl font-semibold text-[var(--rs-ink)]">
              Something went wrong
            </h1>
            <p className="mt-2 text-base text-[var(--rs-text-on-cream-muted)]">
              Please reload this page to continue your document check.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-[var(--rs-radius-pill)] bg-[var(--rs-saffron)] px-6 py-3 text-sm font-bold text-[var(--rs-on-saffron)] hover:bg-[var(--rs-saffron-hover)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reload RejectShield</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
