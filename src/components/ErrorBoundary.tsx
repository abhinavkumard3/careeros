import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onResetDemo?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "An unexpected interface error occurred.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full rounded-xl bg-white dark:bg-[#0D1424] border border-rose-500/50 p-6 space-y-4 shadow-lg">
            <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-300">
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h1 className="text-base font-semibold text-slate-950 dark:text-white">
                CareerPilot AI Recovery
              </h1>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Something prevented this view from rendering safely. Your saved student data remains protected.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {this.state.message}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: "" })}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
              >
                Retry View
              </button>
              {this.props.onResetDemo && (
                <button
                  type="button"
                  onClick={() => {
                    this.props.onResetDemo?.();
                    this.setState({ hasError: false, message: "" });
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-medium text-slate-900 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset Demo Workspace
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
