import React, { useEffect, useRef } from 'react';
import { FileText, Music } from 'lucide-react';
import { Song } from '../../types';
import { usePlayer } from '../../context/PlayerContext';
import { cn } from '../../utils/cn';

interface LyricsViewProps {
  song: Song | null;
  className?: string;
  isCompact?: boolean;
}

export const LyricsView: React.FC<LyricsViewProps> = ({ song, className, isCompact = false }) => {
  const { currentTime, seek } = usePlayer();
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
    container.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  }, [activeIndex]);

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

  return (
    <div ref={containerRef} className={cn('no-scrollbar overflow-y-auto scroll-smooth px-4', className)}>
      <p className="pb-4 pt-6 text-center text-xs text-faint">Tap a line to jump to it</p>

      <div className="space-y-1 pb-8">
        {lyrics.map((line, index) => {
          const isActive = index === activeIndex;
          const isPast = index < activeIndex;

          return (
            <button
              key={`${line.time}-${index}`}
              ref={isActive ? activeLineRef : null}
              type="button"
              onClick={() => seek(line.time)}
              className={cn(
                'block w-full rounded-lg px-3 py-2 text-left transition-colors',
                isActive
                  ? 'text-serif bg-accent/10 text-[22px] leading-snug text-ink'
                  : isPast
                    ? 'text-sm text-faint hover:bg-surface-2 hover:text-ink'
                    : 'text-sm text-muted/70 hover:bg-surface-2 hover:text-ink',
                isCompact && 'text-sm'
              )}
            >
              {line.text}
            </button>
          );
        })}
      </div>
    </div>
  );
};
