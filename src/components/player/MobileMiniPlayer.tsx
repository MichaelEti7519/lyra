import React from 'react';
import { Pause, Play, SkipForward } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { IconButton } from '../ui/Button';

/** Compact mobile bar that floats above the bottom navigation. */
export const MobileMiniPlayer: React.FC = () => {
  const { currentTrack, isPlaying, togglePlay, nextTrack, currentTime, duration, toggleExpanded } =
    usePlayer();
  const { userPreferences } = useLibrary();

  if (!currentTrack) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom,0px))] z-30 isolate overflow-hidden rounded-2xl border border-line/80 bg-surface/95 shadow-[0_12px_36px_-12px_rgba(0,0,0,0.5)] backdrop-blur-2xl md:bottom-3 lg:hidden">
      {userPreferences.reactiveBackground && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={currentTrack.artwork}
            alt=""
            className="h-full w-full scale-125 object-cover opacity-65 blur-2xl saturate-150"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-canvas/60 via-canvas/70 to-canvas/80" />
        </div>
      )}

      <div className="relative z-10 flex min-h-[68px] items-center gap-3 px-3 py-2.5">
        <button
          type="button"
          onClick={() => toggleExpanded(true)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
          aria-label={`Now playing ${currentTrack.title}. Open full player.`}
        >
          <img
            src={currentTrack.artwork}
            alt=""
            referrerPolicy="no-referrer"
            className="h-11 w-11 shrink-0 rounded-[10px] object-cover ring-1 ring-line"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">
              {currentTrack.title}
            </span>
            <span className="block truncate text-xs text-muted">{currentTrack.artistName}</span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas shadow-sm transition-transform active:scale-95"
          >
            {isPlaying ? (
              <Pause size={15} strokeWidth={1.8} fill="currentColor" />
            ) : (
              <Play size={15} strokeWidth={1.8} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <IconButton label="Next track" size="sm" onClick={nextTrack}>
            <SkipForward size={16} fill="currentColor" />
          </IconButton>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-surface-3/70">
          <div className="h-full rounded-r-full bg-accent transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};
