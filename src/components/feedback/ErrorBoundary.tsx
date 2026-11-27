import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected studio error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('RayaStudio ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#292A35]/10 p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B8A]/15 text-[#FF6B8A] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#292A35] mb-2">
              Something tripped in the studio
            </h2>
            <p className="text-sm text-[#5F6274] mb-6 leading-relaxed">
              Your local drafts are safely stored in your browser. Reload to resume editing.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B8A] text-white font-semibold text-sm hover:bg-[#E85272] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
