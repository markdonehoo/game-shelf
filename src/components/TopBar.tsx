import { ArrowLeft, Download, Plane, Type, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePwaInstall } from '../hooks/usePwaInstall';

interface TopBarProps {
  activeGameTitle?: string;
  onBackToShelf?: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
}

export function TopBar({
  activeGameTitle,
  onBackToShelf,
  largeText,
  onToggleLargeText,
}: TopBarProps) {
  const isOnline = useOnlineStatus();
  const { canInstall, triggerInstall } = usePwaInstall();

  return (
    <header className="sticky top-0 z-30 border-b border-oak bg-linen/92 backdrop-blur-md">
      <div className="mx-auto flex min-h-[68px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        {/* Left: Brand or Back to Shelf */}
        <div className="flex min-w-0 items-center gap-3">
          {activeGameTitle && onBackToShelf ? (
            <>
              <button
                type="button"
                onClick={onBackToShelf}
                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl border border-oak bg-card px-4 py-2.5 text-sm font-semibold text-ink shadow-xs transition hover:border-oak-strong hover:bg-card-warm active:scale-[0.98]"
                aria-label="Back to Game Shelf"
              >
                <ArrowLeft className="h-5 w-5 text-navy-deep" />
                <span className="hidden sm:inline">The Shelf</span>
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-serif text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {activeGameTitle}
                </h1>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-oak bg-card shadow-xs"
                aria-hidden="true"
              >
                <svg viewBox="0 0 36 36" className="h-7 w-7">
                  <rect x="3" y="27" width="30" height="4" rx="2" fill="#9D7248" />
                  <rect x="5" y="11" width="7.5" height="16" rx="2" fill="#D98A1C" />
                  <rect x="14.2" y="7" width="7.5" height="20" rx="2" fill="#1E6B69" />
                  <rect x="23.5" y="9" width="7.5" height="18" rx="2" fill="#243B55" />
                </svg>
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold leading-tight tracking-tight text-ink sm:text-2xl">
                  Game Shelf
                </h1>
                <p className="hidden text-xs font-medium text-ink-muted sm:block">
                  Calm offline puzzles for flights &amp; quiet afternoons
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Offline status, Install App, Large Text toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Subtle offline indicator */}
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold md:inline-flex ${
              isOnline
                ? 'border-oak bg-card text-ink-muted'
                : 'border-teal-deep/30 bg-teal-soft text-teal-deep'
            }`}
            title={
              isOnline
                ? 'All puzzles and dictionaries are stored locally for offline play'
                : 'Currently offline — everything continues to work smoothly'
            }
          >
            {isOnline ? (
              <>
                <Plane className="h-3.5 w-3.5 text-teal-deep" />
                <span>Offline Ready</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 text-teal-deep" />
                <span>Offline Mode</span>
              </>
            )}
          </div>

          {canInstall && (
            <button
              type="button"
              onClick={triggerInstall}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl border border-teal-deep/25 bg-teal-soft px-3.5 py-2 text-sm font-semibold text-teal-deep transition hover:bg-teal-deep hover:text-white active:scale-[0.98]"
              title="Install Game Shelf as a standalone app"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Install App</span>
            </button>
          )}

          {/* Large Text Accessibility Toggle */}
          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            className={`inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl border px-3.5 py-2 text-sm font-semibold transition active:scale-[0.98] ${
              largeText
                ? 'border-navy-deep bg-navy-deep text-white shadow-xs'
                : 'border-oak bg-card text-ink hover:border-oak-strong hover:bg-card-warm'
            }`}
            title={largeText ? 'Switch to standard text size' : 'Switch to larger text'}
          >
            <Type className="h-4 w-4" />
            <span className="hidden xs:inline sm:inline">
              {largeText ? 'Large Text: On' : 'Large Text'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
