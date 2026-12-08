import React from 'react';
import { SITE_CONFIG } from '../../site.config';
import { resolveAssetUrl } from '../utils/navigation';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen flex items-center justify-center bg-canvas text-ink p-6 text-center"
        >
          <div className="max-w-md editorial-card p-8 space-y-4">
            <img
              src={resolveAssetUrl(SITE_CONFIG.organization.logoPath)}
              alt={`${SITE_CONFIG.organization.name} Logo`}
              width={48}
              height={48}
              className="h-12 w-12 object-contain mx-auto"
            />
            <h1 className="font-serif text-xl font-bold text-heading">
              {SITE_CONFIG.organization.name}
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Something interrupted rendering this view. Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary px-5 py-2.5 text-sm"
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
