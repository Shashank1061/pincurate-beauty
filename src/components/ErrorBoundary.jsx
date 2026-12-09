import React from 'react';

/** Last-resort fallback so a render error shows a friendly page instead of a blank screen. */
export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Storefront crashed:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-6 text-center">
        <div className="max-w-md space-y-4">
          <h1 className="font-editorial text-4xl font-semibold text-[#1F1B18]">Something went sideways</h1>
          <p className="text-sm text-[#6E655E]">
            The page hit an unexpected error. Reloading usually fixes it.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-[#1F1B18] hover:bg-[#C45C3E] px-6 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors cursor-pointer"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
