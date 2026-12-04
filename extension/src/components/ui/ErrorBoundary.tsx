import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class TabErrorBoundary extends Component<
  { children: ReactNode; resetKey?: string },
  State
> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected UI error occurred.',
    };
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Contained at tab boundary so rest of dashboard remains usable
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-white">Unable to render this view</h3>
                <p className="mt-1 text-xs text-rose-200/80">{this.state.errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (this.state.errorMessage.includes('dynamically imported module')) {
                    window.location.reload();
                    return;
                  }
                  this.setState({ hasError: false, errorMessage: '' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry View
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function TabSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="rounded-2xl border border-borderSubtle bg-surface/90 p-5">
        <div className="h-5 w-48 rounded-lg bg-slate-800" />
        <div className="mt-2 h-3 w-80 max-w-full rounded bg-slate-800/80" />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="h-24 rounded-xl bg-slate-800/60" />
          <div className="h-24 rounded-xl bg-slate-800/60" />
          <div className="h-24 rounded-xl bg-slate-800/60" />
        </div>
      </div>
      <div className="h-64 rounded-2xl border border-borderSubtle bg-surface/90" />
    </div>
  );
}
