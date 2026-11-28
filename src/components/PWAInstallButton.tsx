import { useState } from 'react';
import { CheckCircle2, Download, Laptop, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically suppress install button when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Install JKSSB Constable CBT as an offline app on Android or Laptop"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{isIOS ? 'Install on iOS' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="pwa-install-guide-title"
                  className="font-display text-base font-bold text-slate-900"
                >
                  Install Offline App (Android &amp; Laptop)
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Once installed, all 30 mock tests, scoring, review, and local progress open
                  instantly without internet.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation guide"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isInstallable && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await install();
                  if (ok) setShowGuide(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Install Now (Browser Prompt Ready)
              </button>
            )}

            <div className="space-y-3 text-xs text-slate-700">
              {isIOS ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Smartphone className="h-4 w-4 text-blue-700" />
                    <span>iPhone / iPad (Safari)</span>
                  </div>
                  <p>1. Tap the Share button in the Safari toolbar.</p>
                  <p>2. Scroll down and tap Add to Home Screen, then tap Add.</p>
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Smartphone className="h-4 w-4 text-blue-700" />
                      <span>Android (Chrome / Edge / Brave)</span>
                    </div>
                    <p>1. Open the browser menu (three dots at the top right).</p>
                    <p>2. Tap Install app or Add to Home screen.</p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Laptop className="h-4 w-4 text-blue-700" />
                      <span>Laptop / Desktop (Chrome / Edge)</span>
                    </div>
                    <p>
                      1. Click the Install icon on the right side of the address bar, or open
                      browser Menu -&gt; Cast, save, and share -&gt; Install page as app.
                    </p>
                  </div>
                </>
              )}

              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 flex items-start gap-2 text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                <span>
                  Note: Open the app directly in Chrome, Edge, or Safari (not inside a preview
                  iframe) for one-tap installation and full offline service worker caching.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
