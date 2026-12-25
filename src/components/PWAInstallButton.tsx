import {Download, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-700 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 transition hover:bg-white">
        <Download className="h-3.5 w-3.5" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800">
          <Download className="h-3.5 w-3.5" />
          Install App
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-lg border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-sm font-semibold">
                  Install on iPhone / iPad
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="cursor-pointer rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                1. Tap the <strong className="text-zinc-200">Share</strong>{' '}
                button in Safari.
                <br />
                2. Scroll down and tap{' '}
                <strong className="text-zinc-200">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full cursor-pointer rounded-md bg-zinc-800 py-2 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700">
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
