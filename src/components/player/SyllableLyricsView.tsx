import React, { useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Sliders, Type, LayoutGrid } from 'lucide-react';
import { Song, LyricTheme, FontChoice } from '../../types';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { cn } from '../../utils/cn';

interface SyllableLyricsViewProps {
  song: Song | null;
  className?: string;
  isStageMode?: boolean; // When rendered in Main Stage center view
}

export const SyllableLyricsView: React.FC<SyllableLyricsViewProps> = ({
  song,
  className,
  isStageMode = false
}) => {
  const { currentTime, seek } = usePlayer();
  const { userPreferences, updatePreferences } = useLibrary();
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const lyricTheme = userPreferences.lyricTheme || 'karaoke-spotlight';
  const glowIntensity = userPreferences.lyricGlowIntensity ?? 0.8;
  const fontChoice = userPreferences.fontChoice || 'sans';

  const lyrics = song?.lyrics;

  // Find active line index
  const activeIndex = useMemo(() => {
    if (!lyrics || lyrics.length === 0) return -1;
    let idx = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (currentTime >= lyrics[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [lyrics, currentTime]);

  // Smooth auto-scroll to keep active line centered
  useEffect(() => {
    const container = scrollContainerRef.current;
    const line = activeLineRef.current;
    if (!container || !line) return;

    const target = line.offsetTop - container.clientHeight / 2 + line.clientHeight / 2;
    container.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  }, [activeIndex]);

  if (!song || !lyrics || lyrics.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center p-8 text-center', className)}>
        <Sparkles size={32} className="mb-3 text-accent animate-pulse" />
        <h3 className="text-lg font-semibold text-ink">Syllable-Synced Lyrics</h3>
        <p className="mt-1 max-w-sm text-sm text-muted">
          {song ? `No lyric sheet available for "${song.title}".` : 'Select a track to stream synchronized lyrics.'}
        </p>
      </div>
    );
  }

  const fontClass =
    fontChoice === 'serif' ? 'font-serif' : fontChoice === 'mono' ? 'font-mono' : 'font-sans';

  return (
    <div className={cn('relative flex h-full flex-col overflow-hidden', className)}>
      {/* Top Lyric Controls: Theme, Font, Glow */}
      <div className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line/40 bg-surface/40 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-1.5 rounded-full border border-line bg-surface/70 p-1 backdrop-blur-sm">
          {(
            [
              { id: 'karaoke-spotlight' as LyricTheme, label: 'Spotlight' },
              { id: 'floating-bubbles' as LyricTheme, label: 'Bubbles' },
              { id: 'minimalist-subtitles' as LyricTheme, label: 'Subtitles' }
            ] as const
          ).map(tab => {
            const isActive = lyricTheme === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => updatePreferences({ lyricTheme: tab.id })}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold transition-all',
                  isActive ? 'bg-accent text-accent-contrast shadow-sm' : 'text-muted hover:text-ink'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {/* Font Toggle */}
          <div className="flex items-center gap-1 rounded-full border border-line bg-surface/70 p-1">
            {(['sans', 'serif', 'mono'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => updatePreferences({ fontChoice: f })}
                className={cn(
                  'h-6 w-6 rounded-full text-xs font-bold uppercase transition-colors',
                  fontChoice === f ? 'bg-surface-2 text-ink shadow-xs' : 'text-muted hover:text-ink'
                )}
                title={`Font: ${f}`}
              >
                {f === 'serif' ? 'S' : f === 'mono' ? 'M' : 'A'}
              </button>
            ))}
          </div>

          {/* Glow Intensity Indicator */}
          <div className="hidden items-center gap-2 sm:flex">
            <Sparkles size={14} className="text-accent" />
            <input
              type="range"
              min={0.2}
              max={1.0}
              step={0.1}
              value={glowIntensity}
              onChange={e => updatePreferences({ lyricGlowIntensity: parseFloat(e.target.value) })}
              title="Glow intensity"
              aria-label="Glow intensity"
              className="h-1.5 w-16 cursor-pointer appearance-none rounded-full bg-surface-3 accent-accent"
            />
          </div>
        </div>
      </div>

      {/* Main Lyrics Stage */}
      <div
        ref={scrollContainerRef}
        className={cn(
          'no-scrollbar relative flex-1 overflow-y-auto px-4 py-16 scroll-smooth transition-all',
          lyricTheme === 'karaoke-spotlight' && 'text-center',
          lyricTheme === 'minimalist-subtitles' && 'flex flex-col justify-end pb-24 text-center'
        )}
      >
        <div className="mx-auto max-w-3xl space-y-4">
          {lyrics.map((line, idx) => {
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            const isNext = idx > activeIndex;

            // Generate word timestamps if not explicitly set
            const words = useMemo(() => {
              if (line.words && line.words.length > 0) return line.words;
              const lineWords = line.text.split(' ');
              const nextLineTime = lyrics[idx + 1]?.time ?? line.time + 6;
              const duration = Math.max(2, nextLineTime - line.time);
              const wordDuration = duration / Math.max(1, lineWords.length);

              return lineWords.map((word, wIdx) => ({
                text: word,
                time: line.time + wIdx * wordDuration,
                duration: wordDuration
              }));
            }, [line, idx]);

            // ─── THEME 1: KARAOKE SPOTLIGHT ─────────────────────────────────
            if (lyricTheme === 'karaoke-spotlight') {
              return (
                <div
                  key={`${line.time}-${idx}`}
                  ref={isActive ? activeLineRef : null}
                  onClick={() => seek(line.time)}
                  className={cn(
                    'group cursor-pointer rounded-2xl py-3 px-4 transition-all duration-300',
                    isActive ? 'scale-105' : 'hover:opacity-80'
                  )}
                >
                  <p
                    className={cn(
                      'leading-tight transition-all duration-300',
                      fontClass,
                      isStageMode ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl sm:text-3xl',
                      isActive
                        ? 'font-extrabold text-ink'
                        : isPast
                        ? 'font-medium text-faint opacity-50'
                        : 'font-medium text-muted/60 blur-[1.2px] hover:blur-none'
                    )}
                    style={
                      isActive
                        ? {
                            textShadow: `0 0 ${Math.round(24 * glowIntensity)}px var(--accent)`
                          }
                        : undefined
                    }
                  >
                    {words.map((wordObj, wIdx) => {
                      const isWordActive =
                        isActive &&
                        currentTime >= wordObj.time &&
                        currentTime < wordObj.time + wordObj.duration;
                      const isWordPast = isActive && currentTime >= wordObj.time + wordObj.duration;

                      return (
                        <span
                          key={wIdx}
                          className={cn(
                            'inline-block transition-transform duration-150',
                            isWordActive
                              ? 'scale-110 text-accent font-black underline decoration-accent/40 decoration-wavy'
                              : isWordPast
                              ? 'text-ink'
                              : isActive
                              ? 'text-muted'
                              : ''
                          )}
                        >
                          {wordObj.text}{' '}
                        </span>
                      );
                    })}
                  </p>
                </div>
              );
            }

            // ─── THEME 2: FLOATING BUBBLES ─────────────────────────────────
            if (lyricTheme === 'floating-bubbles') {
              return (
                <motion.div
                  key={`${line.time}-${idx}`}
                  ref={isActive ? activeLineRef : null}
                  onClick={() => seek(line.time)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    'group cursor-pointer rounded-3xl border p-4 text-left backdrop-blur-md transition-all duration-300',
                    fontClass,
                    isActive
                      ? 'border-accent bg-accent/15 text-ink shadow-lg shadow-accent/20 scale-102'
                      : isPast
                      ? 'border-line/40 bg-surface/30 text-faint opacity-60'
                      : 'border-line/20 bg-surface/20 text-muted/50 blur-[1px] hover:blur-none'
                  )}
                >
                  <p className={cn('text-lg sm:text-xl font-semibold leading-relaxed')}>
                    {line.text}
                  </p>
                </motion.div>
              );
            }

            // ─── THEME 3: MINIMALIST SUBTITLES ─────────────────────────────
            return (
              <div
                key={`${line.time}-${idx}`}
                ref={isActive ? activeLineRef : null}
                onClick={() => seek(line.time)}
                className={cn(
                  'cursor-pointer transition-all duration-300 py-1',
                  fontClass,
                  isActive
                    ? 'text-2xl sm:text-3xl font-bold text-ink'
                    : 'hidden' // Only show active line prominently in minimalist subtitle mode
                )}
              >
                <span
                  className="rounded-lg bg-black/60 px-4 py-2 backdrop-blur-md"
                  style={{
                    boxShadow: `0 0 ${Math.round(18 * glowIntensity)}px var(--accent)`
                  }}
                >
                  {line.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
