import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function ToastHost() {
  const { toasts, dismissToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#2C8E63] shrink-0" />
          ) : toast.tone === 'error' || toast.tone === 'warning' ? (
            <AlertCircle className="w-4 h-4 text-[#D63B5C] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#3B82C4] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 bg-white border border-[#292A35]/12 rounded-2xl px-4 py-3 shadow-lg text-sm text-[#292A35]"
          >
            {icon}
            <span className="flex-1 leading-snug font-medium">{toast.text}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="text-[#5F6274] hover:text-[#292A35] p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
