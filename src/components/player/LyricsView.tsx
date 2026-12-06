import React, { useEffect, useRef } from 'react';
import { FileText, Music } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Song } from '../../types';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { cn } from '../../utils/cn';

interface LyricsViewProps {
  song: Song | null;
  className?: string;
  isCompact?: boolean;
  isImmersive?: boolean;
}

export const LyricsView: React.FC<LyricsViewProps> = ({
  song,
  className,
  isCompact = false,
  isImmersive = false
}) => {
  const { currentTime, seek } = usePlayer();
  const { userPreferences } = useLibrary();
  const shouldReduceMotion = useReducedMotion();
  const activeLineRef = useRef<HTMLButtonElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const lyrics = song?.lyrics;

  let activeIndex = -1;
  if (lyrics && lyrics.length > 0) {
    for (let index = 0; index < lyrics.length; index += 1) {
      if (currentTime >= lyrics[index].time) {
        activeIndex = index;
      } else {
        break;
      }
    }
  }

  useEffect(() => {
    const container = containerRef.current;
    const line = activeLineRef.current;
    if (!container || !line) return;

    // Scroll inside the panel only — scrollIntoView would also move the page.
    const target = line.offsetTop - container.clientHeight / 2 + line.clientHeight / 2;
    container.scrollTo({
      top: Math.max(0, target),
      behavior: shouldReduceMotion ? 'auto' : 'smooth'
    });
  }, [activeIndex, shouldReduceMotion]);

  if (!song) {
    return (
      <div className={cn('flex flex-col items-center justify-center px-6 text-center', className)}>
        <Music size={24} className="mb-3 text-faint" />
        <p className="text-sm text-muted">Play a track to see its lyrics.</p>
      </div>
    );
  }

  if (!lyrics || lyrics.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center px-6 text-center', className)}>
        <FileText size={24} className="mb-3 text-faint" />
        <p className="text-sm font-medium text-ink">No lyrics for this track</p>
        <p className="mt-1 max-w-xs text-sm text-muted">
          Lyrics for “{song.title}” have not been added yet.
        </p>
      </div>
    );
  }

  const fontClass =
    userPreferences.fontChoice === 'serif'
      ? 'font-choice-serif'
      : userPreferences.fontChoice === 'mono'
        ? 'font-choice-mono'
        : 'font-choice-sans';

  return (
    <div ref={containerRef} className={cn('no-scrollbar overflow-y-auto scroll-smooth px-4', className)}>
      <p className="pb-4 pt-6 text-center text-xs text-faint">
        {isImmersive ? 'Tap a lyric to jump to that moment' : 'Select a timed line to seek'}
      </p>

      <div className="space-y-1 pb-8">
        {lyrics.map((line, index) => {
          const isActive = index === activeIndex;
          const isPast = index < activeIndex;
          const isSpotlight = userPreferences.lyricTheme === 'karaoke-spotlight';
          const isBubbles = userPreferences.lyricTheme === 'floating-bubbles';
          const isSubtitles = userPreferences.lyricTheme === 'minimalist-subtitles';
          const glow = Math.round((userPreferences.lyricGlowIntensity ?? 0) * 10);

          return (
            <button
              key={`${line.time}-${index}`}
              ref={isActive ? activeLineRef : null}
              aria-current={isActive ? 'true' : undefined}
              type="button"
              onClick={() => seek(line.time)}
              className={cn(
                'block w-full transition-all duration-300',
                isImmersive
                  ? 'border-transparent px-3 py-3 text-center'
                  : 'border px-3 py-2 text-left',
                isBubbles ? 'rounded-xl' : 'rounded-md',
                isImmersive
                  ? isActive
                    ? 'scale-[1.02] text-xl font-semibold leading-snug text-ink sm:text-2xl'
                    : isPast
                      ? 'text-sm text-faint'
                      : 'text-base text-muted'
                  : isSpotlight && isActive
                    ? 'bg-accent/10 text-lg font-semibold leading-snug text-ink sm:text-xl'
                    : isSubtitles && isActive
                      ? 'bg-surface-2 text-base font-semibold leading-snug text-ink'
                      : isPast
                        ? 'border-transparent text-sm text-faint hover:bg-surface-2 hover:text-ink'
                        : 'border-transparent text-sm text-muted hover:bg-surface-2 hover:text-ink',
                isImmersive && isBubbles && isActive && 'border-accent/25 bg-accent/10',
                isBubbles &&
                  (isActive
                    ? 'border-accent/25 bg-accent/10'
                    : 'border-line/60 bg-surface/50'),
                isSubtitles && !isActive && 'opacity-65',
                fontClass,
                !isImmersive && isCompact && isActive && 'text-base'
              )}
              style={
                isActive && isSpotlight && glow > 0
                  ? {
                      textShadow: `0 0 ${glow}px color-mix(in srgb, var(--accent) 28%, transparent)`
                    }
                  : undefined
              }
            >
              {line.text}
            </button>
          );
        })}
      </div>
    </div>
  );
};
