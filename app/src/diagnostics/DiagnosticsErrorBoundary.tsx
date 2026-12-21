import React from 'react';
import { diagnosticsStore } from './diagnosticsStore';

interface State {
  hasError: boolean;
  message: string;
}

export class DiagnosticsErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    diagnosticsStore.add('react', error.message, info.componentStack?.slice(0, 500));
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#1a2433] text-[#fef3c7] flex items-center justify-center p-6">
          <div className="pixel-window max-w-md w-full p-5 space-y-3 text-[#292524]">
            <h2 className="font-pixel text-xs text-[#991b1b]">RENDER ERROR</h2>
            <p className="text-xs font-mono">{this.state.message}</p>
            <div className="flex gap-2">
              <button
                onClick={() => diagnosticsStore.exportJson()}
                className="pixel-btn px-3 py-1.5 bg-[#f59e0b] text-[#1e140c] text-xs font-bold"
              >
                Export Logs
              </button>
              <button
                onClick={() => window.location.reload()}
                className="pixel-btn px-3 py-1.5 bg-[#0d9488] text-white text-xs font-bold"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
