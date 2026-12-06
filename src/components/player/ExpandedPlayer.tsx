import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  ChevronDown,
  Heart,
  ListMusic,
  Mic2,
  Moon,
  MoreHorizontal,
  Pause,
  Play,
  Radio,
  Repeat,
  Repeat1,
  Share2,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume1,
  Volume2,
  VolumeX,
  Activity
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { formatDuration } from '../../utils/formatters';
import { IconButton } from '../ui/Button';
import { Menu } from '../ui/Menu';
import { Scrubber } from './Scrubber';
import { LyricsView } from './LyricsView';
import { RetroDeck } from './RetroDeck';
import { LiveVisualizer } from './LiveVisualizer';
import { VibeCardModal } from '../common/VibeCardModal';
import { cn } from '../../utils/cn';

type Panel = 'none' | 'lyrics' | 'queue';

export const ExpandedPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    queue,
    isExpanded,
    toggleExpanded,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    playTrack,
    sleepTimerOption,
    setSleepTimer,
    startSmartRadio,
    showLyrics,
    showQueue
  } = usePlayer();

  const { isSongLiked, toggleLikeSong, isSongDownloaded, toggleDownloadSong, openShareModal, userPreferences } =
    useLibrary();

  const [panel, setPanel] = useState<Panel>('none');
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [isVibeCardOpen, setIsVibeCardOpen] = useState(false);

  useEffect(() => {
    if (!isExpanded) {
      setPanel('none');
      return;
    }
    if (showLyrics) setPanel('lyrics');
    else if (showQueue) setPanel('queue');
  }, [isExpanded, showLyrics, showQueue]);

  if (!isExpanded || !currentTrack) return null;

  const isLiked = isSongLiked(currentTrack.id);
  const isDownloaded = isSongDownloaded(currentTrack.id);
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const handleShare = () =>
    openShareModal({
      type: 'song',
      id: currentTrack.id,
      title: currentTrack.title,
      subtitle: `${currentTrack.artistName} · ${currentTrack.albumTitle}`,
      artwork: currentTrack.artwork,
      url: window.location.href,
      genre: currentTrack.genre
    });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-canvas animate-fade-in"
    >
      {/* Ambient artwork wash */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <img
          src={currentTrack.artwork}
          alt=""
          className={cn(
            'h-full w-full scale-110 object-cover blur-3xl transition-all duration-700',
            userPreferences.reactiveBackground
              ? 'scale-125 opacity-80 saturate-150 brightness-110'
              : 'opacity-10 saturate-50'
          )}
        />
        <div className={cn(
          'absolute inset-0 transition-colors duration-700',
          userPreferences.reactiveBackground
            ? 'bg-gradient-to-b from-canvas/25 via-canvas/45 to-canvas/75'
            : 'bg-canvas/90'
        )} />
      </div>

      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
        <IconButton label="Close full screen player" onClick={() => toggleExpanded(false)}>
          <ChevronDown size={22} />
        </IconButton>

        <div className="min-w-0 text-center">
          <p className="text-[11px] uppercase tracking-[0.16em] text-faint">Playing from</p>
          <p className="truncate text-sm font-medium text-ink">{currentTrack.albumTitle}</p>
        </div>

        <Menu
          align="end"
          trigger={
            <IconButton label="More options">
              <MoreHorizontal size={20} />
            </IconButton>
          }
          items={[
            { label: 'Start radio from this song', icon: Radio, onSelect: () => startSmartRadio(currentTrack) },
            {
              label: isDownloaded ? 'Remove download' : 'Download for offline',
              icon: isDownloaded ? CheckCircle2 : ArrowDownToLine,
              onSelect: () => toggleDownloadSong(currentTrack.id)
            },
            { label: 'Create lyric & vibe card', icon: Sparkles, onSelect: () => setIsVibeCardOpen(true) },
            { label: 'Share song', icon: Share2, onSelect: handleShare },
            {
              label: 'Sleep timer · 30 min',
              icon: Moon,
              separatorBefore: true,
              onSelect: () => setSleepTimer(sleepTimerOption === 30 ? null : 30)
            },
            {
              label: 'Sleep timer · end of track',
              onSelect: () => setSleepTimer(sleepTimerOption === 'end_of_track' ? null : 'end_of_track')
            },
            {
              label: 'Turn off sleep timer',
              disabled: sleepTimerOption === null,
              onSelect: () => setSleepTimer(null)
            }
          ]}
        />
      </header>

      <div className="relative z-10 flex-1 px-4 pb-10 pt-2 sm:px-6">
        <div
          className={cn(
            'mx-auto grid min-h-[min(80vh,760px)] w-full items-center gap-8',
            panel === 'lyrics'
              ? 'max-w-[1500px] xl:grid-cols-[minmax(240px,0.9fr)_minmax(340px,1fr)_minmax(280px,0.9fr)] xl:items-center xl:gap-8'
              : 'max-w-6xl lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:items-center lg:gap-14'
          )}
        >
          {/* Artwork / Retro Deck Mode */}
          <div
            className={cn(
              'mx-auto w-full',
              panel === 'lyrics'
                ? 'max-w-[min(76vw,380px)] xl:max-w-none'
                : 'max-w-[min(76vw,380px)] lg:max-w-none'
            )}
          >
            <div className="relative aspect-square overflow-hidden rounded-[28px] bg-transparent">
              <RetroDeck
                mode={userPreferences.deckMode}
                artwork={currentTrack.artwork}
                isPlaying={isPlaying}
                title={currentTrack.title}
                artistName={currentTrack.artistName}
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowVisualizer(prev => !prev)}
                aria-pressed={showVisualizer}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface/70 px-4 py-2 text-xs font-medium text-muted backdrop-blur transition-colors hover:text-ink"
              >
                <Activity size={14} className={showVisualizer ? 'text-accent' : ''} />
                {showVisualizer ? 'Hide visualizer' : 'Show visualizer'}
              </button>
              <button
                type="button"
                onClick={() => setIsVibeCardOpen(true)}
                title="Create lyric & vibe card"
                className="flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 py-2 text-xs font-medium text-muted backdrop-blur transition-colors hover:border-accent/40 hover:text-accent"
              >
                <Sparkles size={14} className="text-accent" />
                <span>Vibe card</span>
              </button>
            </div>

            {showVisualizer && (
              <div className="mt-3 h-20 overflow-hidden rounded-xl border border-line bg-surface/70 p-2 backdrop-blur">
                <LiveVisualizer
                  mode={userPreferences.visualizerMode}
                  isPlaying={isPlaying}
                  className="h-full w-full"
                />
              </div>
            )}
          </div>

          {/* Track details & transport */}
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.16em] text-faint">
              {currentTrack.genre} · {currentTrack.year}
            </p>

            <h1 className="mt-2 text-serif text-[36px] leading-tight text-ink sm:text-[48px]">
              {currentTrack.title}
            </h1>

            <p className="mt-1 text-base text-muted">{currentTrack.artistName}</p>

            <div className="mt-5 flex items-center gap-2">
              <IconButton
                label={isLiked ? 'Remove from liked songs' : 'Save to liked songs'}
                active={isLiked}
                onClick={() => toggleLikeSong(currentTrack.id)}
              >
                <Heart size={19} fill={isLiked ? 'currentColor' : 'none'} />
              </IconButton>
              <IconButton
                label={isDownloaded ? 'Remove download' : 'Download for offline'}
                active={isDownloaded}
                onClick={() => toggleDownloadSong(currentTrack.id)}
              >
                {isDownloaded ? <CheckCircle2 size={19} /> : <ArrowDownToLine size={19} />}
              </IconButton>
              <IconButton label="Share song" onClick={handleShare}>
                <Share2 size={19} />
              </IconButton>
              <IconButton label="Start radio from this song" onClick={() => startSmartRadio(currentTrack)}>
                <Radio size={19} />
              </IconButton>
            </div>

            <div className="mt-6">
              <Scrubber value={currentTime} max={duration} onChange={seek} label="Seek within track" />
              <div className="mt-1 flex justify-between text-xs tabular-nums text-faint">
                <span>{formatDuration(currentTime)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <IconButton
                label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
                active={shuffle}
                onClick={() => toggleShuffle()}
              >
                <Shuffle size={20} />
              </IconButton>

              <IconButton label="Previous track" size="lg" onClick={prevTrack}>
                <SkipBack size={24} fill="currentColor" />
              </IconButton>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-ink text-canvas transition-transform hover:scale-105 active:scale-95"
              >
                {isPlaying ? (
                  <Pause size={26} fill="currentColor" />
                ) : (
                  <Play size={26} fill="currentColor" className="ml-1" />
                )}
              </button>

              <IconButton label="Next track" size="lg" onClick={nextTrack}>
                <SkipForward size={24} fill="currentColor" />
              </IconButton>

              <IconButton
                label={
                  repeat === 'one'
                    ? 'Repeat one track'
                    : repeat === 'all'
                    ? 'Repeat queue'
                    : 'Disable repeat'
                }
                active={repeat !== 'off'}
                onClick={toggleRepeat}
              >
                {repeat === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
              </IconButton>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <IconButton label={isMuted ? 'Unmute' : 'Mute'} size="sm" onClick={toggleMute}>
                <VolumeIcon size={18} />
              </IconButton>
              <Scrubber
                value={isMuted ? 0 : volume}
                max={1}
                step={0.01}
                onChange={setVolume}
                label="Volume"
                tone="ink"
                className="max-w-[220px]"
              />
            </div>

            <div className="mt-6 flex items-center gap-1 rounded-full border border-line bg-surface/60 p-1 backdrop-blur">
              <button
                type="button"
                onClick={() => setPanel(prev => (prev === 'lyrics' ? 'none' : 'lyrics'))}
                aria-pressed={panel === 'lyrics'}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-colors',
                  panel === 'lyrics' ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'
                )}
              >
                <Mic2 size={15} />
                Lyrics
              </button>
              <button
                type="button"
                onClick={() => setPanel(prev => (prev === 'queue' ? 'none' : 'queue'))}
                aria-pressed={panel === 'queue'}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-colors',
                  panel === 'queue' ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'
                )}
              >
                <ListMusic size={15} />
                Up next ({queue.length})
              </button>
            </div>
          </div>

          {panel === 'lyrics' && (
            <section
              aria-label="Lyrics"
              className="h-[min(58vh,600px)] min-h-[280px] overflow-hidden"
            >
              <LyricsView song={currentTrack} className="h-full min-h-0" isImmersive />
            </section>
          )}
        </div>

        {panel === 'queue' && (
          <div className="mx-auto mt-8 w-full max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface/85 backdrop-blur-xl animate-rise-in">
            <div className="flex h-[320px] flex-col">
              <div className="flex-1 overflow-y-auto p-3">
                {queue.length === 0 ? (
                  <p className="py-16 text-center text-sm text-muted">Your queue is empty.</p>
                ) : (
                  queue.map((song, index) => (
                    <button
                      key={`${song.id}-${index}`}
                      type="button"
                      onClick={() => playTrack(song)}
                      className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-surface-2"
                    >
                      <img
                        src={song.artwork}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-md object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {song.title}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {song.artistName}
                        </span>
                      </span>
                      <span className="text-xs tabular-nums text-faint">
                        {formatDuration(song.duration)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <VibeCardModal
        song={currentTrack}
        isOpen={isVibeCardOpen}
        onClose={() => setIsVibeCardOpen(false)}
        lyricSnippet={currentTrack.lyrics?.[0]?.text}
      />
    </div>
  );
};
