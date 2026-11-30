import React from 'react';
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
  VolumeX
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { formatDuration } from '../../utils/formatters';
import { IconButton } from '../ui/Button';
import { Menu } from '../ui/Menu';
import { Scrubber } from './Scrubber';

/** Desktop player bar: identity on the left, transport in the middle, extras on the right. */
export const MiniPlayer: React.FC = () => {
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

  const { isSongLiked, toggleLikeSong, isSongDownloaded, toggleDownloadSong, openShareModal } =
    useLibrary();

  if (!currentTrack) {
    return (
      <div className="hidden h-[84px] shrink-0 items-center justify-center border-t border-line px-6 text-sm text-faint md:flex">
        Nothing playing yet — pick a track to start.
      </div>
    );
  }

  const isLiked = isSongLiked(currentTrack.id);
  const isDownloaded = isSongDownloaded(currentTrack.id);
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      role="region"
      aria-label="Player"
      className="mx-3 mb-3 hidden h-[76px] shrink-0 items-center gap-4 rounded-[20px] border border-line-strong/70 bg-surface/95 px-3 shadow-floating backdrop-blur-2xl md:flex lg:mx-4 lg:px-4"
    >
      {/* Now playing */}
      <div className="flex min-w-0 flex-1 items-center gap-3 md:w-[26%] md:flex-none">
        <button
          type="button"
          onClick={() => toggleExpanded(true)}
          className="group relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-[14px] bg-surface-2 ring-1 ring-line"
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
      <div className="flex w-full max-w-[560px] flex-col items-center gap-1">
        <div className="flex items-center gap-2 sm:gap-3">
          <IconButton
            label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
            size="sm"
            active={shuffle}
            onClick={toggleShuffle}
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
      <div className="flex flex-1 items-center justify-end gap-1 md:w-[26%] md:flex-none">
        <IconButton
          label="Lyrics"
          size="sm"
          active={showLyrics}
          onClick={() => {
            toggleLyrics();
            toggleExpanded(true);
          }}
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
    </div>
  );
};
