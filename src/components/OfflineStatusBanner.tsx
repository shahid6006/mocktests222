import { RefreshCw, WifiOff, CheckCircle2, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface OfflineStatusBannerProps {
  offlineReady: boolean;
  needRefresh: boolean;
  onDismissOfflineReady: () => void;
  onApplyUpdate: () => void;
}

export function OfflineStatusBanner({
  offlineReady,
  needRefresh,
  onDismissOfflineReady,
  onApplyUpdate,
}: OfflineStatusBannerProps) {
  const isOnline = useOnlineStatus();

  if (isOnline && !offlineReady && !needRefresh) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 space-y-2 pointer-events-none">
      {!isOnline && (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950 shadow-lg">
          <WifiOff className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Offline Mode Active · All 30 mocks, Smart Review &amp; local data remain available.
          </span>
        </div>
      )}

      {needRefresh && (
        <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-blue-600 bg-slate-900 px-3.5 py-2.5 text-xs text-white shadow-lg">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 shrink-0 text-blue-300" />
            <span>Updated offline version ready.</span>
          </div>
          <button
            type="button"
            onClick={onApplyUpdate}
            className="rounded-lg bg-blue-600 px-3 py-1 font-semibold text-white hover:bg-blue-500 cursor-pointer whitespace-nowrap"
          >
            Update Now
          </button>
        </div>
      )}

      {offlineReady && !needRefresh && (
        <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>App &amp; all 30 mock tests cached for offline use.</span>
          </div>
          <button
            type="button"
            onClick={onDismissOfflineReady}
            aria-label="Dismiss offline ready notification"
            className="rounded p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
