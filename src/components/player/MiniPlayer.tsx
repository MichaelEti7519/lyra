import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownToLine,
  CheckCircle2,
  ChevronUp,
  Heart,
  ListMusic,
  Maximize2,
  Mic2,
  Moon,
  Pause,
  Play,
  Radio,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { formatDuration } from '../../utils/formatters';
import { IconButton } from '../ui/Button';
import { Menu } from '../ui/Menu';
import { Scrubber } from './Scrubber';
import { LyricsView } from './LyricsView';
import { LiveVisualizer } from './LiveVisualizer';

/** Desktop player bar: identity on the left, transport in the middle, extras on the right. */
export const MiniPlayer: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [showWideVisualizer, setShowWideVisualizer] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1280px)');
    const updateVisibility = () => setShowWideVisualizer(mediaQuery.matches);
    updateVisibility();
    mediaQuery.addEventListener('change', updateVisibility);
    return () => mediaQuery.removeEventListener('change', updateVisibility);
  }, []);

  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    toggleExpanded,
    toggleLyrics,
    toggleQueue,
    showLyrics,
    showQueue,
    sleepTimerOption,
    setSleepTimer,
    startSmartRadio
  } = usePlayer();

  const {
    isSongLiked,
    toggleLikeSong,
    isSongDownloaded,
    toggleDownloadSong,
    openShareModal,
    userPreferences
  } = useLibrary();

  if (!currentTrack) {
    return (
      <div className="hidden h-[84px] shrink-0 items-center justify-center border-t border-line bg-surface/70 px-6 text-sm text-faint lg:flex">
        Nothing playing yet — pick a track to start.
      </div>
    );
  }

  const isLiked = isSongLiked(currentTrack.id);
  const isDownloaded = isSongDownloaded(currentTrack.id);
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      role="region"
      aria-label="Player"
      className="relative isolate hidden h-[88px] shrink-0 items-center gap-6 overflow-hidden border-t border-line bg-surface/90 px-5 backdrop-blur-2xl lg:flex lg:px-7"
    >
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

      <AnimatePresence initial={false}>
        {showLyrics && (
          <motion.section
            aria-label="Lyrics"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[calc(100%+12px)] right-5 z-40 flex h-[330px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface/90 shadow-[0_16px_48px_-16px_rgba(0,0,0,0.42)] backdrop-blur-2xl lg:right-7"
          >
            <header className="flex items-center gap-3 border-b border-line px-4 py-3">
              <img
                src={currentTrack.artwork}
                alt=""
                className="h-9 w-9 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">Lyrics</p>
                <p className="truncate text-xs font-medium text-ink">{currentTrack.title}</p>
                <p className="truncate text-[11px] text-muted">{currentTrack.artistName}</p>
              </div>
              <IconButton label="Close lyrics" size="sm" onClick={() => toggleLyrics(false)}>
                <X size={16} />
              </IconButton>
            </header>
            <LyricsView song={currentTrack} isCompact isImmersive className="min-h-0 flex-1" />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Now playing */}
      <div className="relative z-10 flex min-w-0 flex-1 basis-0 items-center gap-3">
        <button
          type="button"
          onClick={() => toggleExpanded(true)}
          className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-surface-2 ring-1 ring-line"
          aria-label="Open now playing"
        >
          <img
            src={currentTrack.artwork}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <ChevronUp size={18} />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => toggleExpanded(true)}
            className="block max-w-full truncate text-left text-sm font-semibold text-ink hover:underline"
          >
            {currentTrack.title}
          </button>
          <p className="truncate text-[13px] text-muted">{currentTrack.artistName}</p>
        </div>

        {showWideVisualizer && (
          <div className="h-8 w-12 shrink-0" aria-hidden="true">
            <LiveVisualizer
              mode={userPreferences.bottomVisualizerStyle}
              isPlaying={isPlaying}
              showUnavailableMessage={false}
              className="h-full w-full"
            />
          </div>
        )}

        <IconButton
          label={isLiked ? 'Remove from liked songs' : 'Save to liked songs'}
          size="sm"
          active={isLiked}
          onClick={() => toggleLikeSong(currentTrack.id)}
        >
          <Heart size={16} strokeWidth={1.8} fill={isLiked ? 'currentColor' : 'none'} />
        </IconButton>
      </div>

      {/* Transport */}
      <div className="relative z-10 flex min-w-0 flex-[1.35] flex-col items-center gap-1">
        <div className="flex items-center gap-2 sm:gap-3">
          <IconButton
            label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
            size="sm"
            active={shuffle}
            onClick={() => toggleShuffle()}
          >
            <Shuffle size={16} strokeWidth={1.8} />
          </IconButton>

          <IconButton label="Previous track" onClick={prevTrack}>
            <SkipBack size={18} strokeWidth={1.8} fill="currentColor" />
          </IconButton>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-canvas shadow-sm transition-all hover:scale-[1.04] hover:shadow-md active:scale-[0.96]"
          >
            {isPlaying ? <Pause size={17} strokeWidth={1.8} fill="currentColor" /> : <Play size={17} strokeWidth={1.8} fill="currentColor" className="ml-0.5" />}
          </button>

          <IconButton label="Next track" onClick={nextTrack}>
            <SkipForward size={18} strokeWidth={1.8} fill="currentColor" />
          </IconButton>

          <IconButton
            label={
              repeat === 'one' ? 'Repeat one track' : repeat === 'all' ? 'Repeat queue' : 'Disable repeat'
            }
            size="sm"
            active={repeat !== 'off'}
            onClick={toggleRepeat}
          >
            {repeat === 'one' ? <Repeat1 size={16} /> : <Repeat size={16} />}
          </IconButton>
        </div>

        <div className="flex w-full items-center gap-2">
          <span className="w-10 shrink-0 text-right text-[11px] tabular-nums text-faint">
            {formatDuration(currentTime)}
          </span>
          <Scrubber
            value={currentTime}
            max={duration}
            onChange={seek}
            label="Seek within track"
          />
          <span className="w-10 shrink-0 text-[11px] tabular-nums text-faint">
            {formatDuration(duration)}
          </span>
        </div>
      </div>

      {/* Extras */}
      <div className="relative z-10 flex min-w-0 flex-1 basis-0 items-center justify-end gap-1">
        <IconButton
          label="Lyrics"
          size="sm"
          active={showLyrics}
          onClick={() => toggleLyrics(!showLyrics)}
        >
          <Mic2 size={17} strokeWidth={1.8} />
        </IconButton>

        <IconButton label="Queue" size="sm" active={showQueue} onClick={() => toggleQueue()}>
          <ListMusic size={17} strokeWidth={1.8} />
        </IconButton>

        <div className="hidden items-center gap-2 pl-1 lg:flex">
          <IconButton label={isMuted ? 'Unmute' : 'Mute'} size="sm" onClick={toggleMute}>
            <VolumeIcon size={17} />
          </IconButton>
          <Scrubber
            value={isMuted ? 0 : volume}
            max={1}
            step={0.01}
            onChange={setVolume}
            label="Volume"
            tone="ink"
            className="w-24"
          />
        </div>

        <Menu
          align="end"
          trigger={
            <IconButton label="More player options" size="sm">
              <span className="flex gap-[3px]">
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
                <span className="h-1 w-1 rounded-full bg-current" />
              </span>
            </IconButton>
          }
          items={[
            {
              label: 'Start radio from this song',
              icon: Radio,
              onSelect: () => startSmartRadio(currentTrack)
            },
            {
              label: isDownloaded ? 'Remove download' : 'Download for offline',
              icon: isDownloaded ? CheckCircle2 : ArrowDownToLine,
              onSelect: () => toggleDownloadSong(currentTrack.id)
            },
            {
              label: 'Share song',
              icon: Share2,
              onSelect: () =>
                openShareModal({
                  type: 'song',
                  id: currentTrack.id,
                  title: currentTrack.title,
                  subtitle: `${currentTrack.artistName} · ${currentTrack.albumTitle}`,
                  artwork: currentTrack.artwork,
                  url: window.location.href,
                  genre: currentTrack.genre
                })
            },
            {
              label: 'Sleep timer · 30 min',
              icon: Moon,
              separatorBefore: true,
              onSelect: () => setSleepTimer(sleepTimerOption === 30 ? null : 30)
            },
            {
              label: 'Sleep timer · end of track',
              onSelect: () =>
                setSleepTimer(sleepTimerOption === 'end_of_track' ? null : 'end_of_track')
            },
            {
              label: 'Turn off sleep timer',
              disabled: sleepTimerOption === null,
              onSelect: () => setSleepTimer(null)
            }
          ]}
        />

        <IconButton
          label="Full screen player"
          size="sm"
          onClick={() => toggleExpanded(true)}
        >
          <Maximize2 size={17} />
        </IconButton>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-line/40">
        <div
          className="h-full bg-accent transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
