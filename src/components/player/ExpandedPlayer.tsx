import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';
import {
  ArrowDownToLine,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
  Trash2,
  Volume1,
  Volume2,
  VolumeX,
  Activity,
  X
} from 'lucide-react';
import type { DeckMode } from '../../types';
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

type Panel = 'lyrics' | 'queue';

const DECKS: Array<{ id: DeckMode; name: string; caption: string }> = [
  { id: 'modern', name: 'Modern', caption: 'Artwork first' },
  { id: 'vinyl', name: 'Vinyl', caption: 'Turntable' },
  { id: 'cassette', name: 'Cassette', caption: 'Tape deck' },
  { id: 'cd', name: 'CD', caption: 'Compact disc' },
  { id: 'winamp', name: 'Winamp', caption: 'Digital classic' }
];

const surfaceByDeck: Record<DeckMode, string> = {
  modern: 'gap-2',
  vinyl: 'rounded-2xl border border-[#c7b995]/25 bg-[#292722] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_24px_rgba(0,0,0,0.25)]',
  cassette: 'rounded-xl border border-[#92958d]/35 bg-[#3b3e3d] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_22px_rgba(0,0,0,0.28)]',
  cd: 'rounded-full border border-white/20 bg-[linear-gradient(135deg,#3b4148,#1c2024)] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_8px_22px_rgba(0,0,0,0.28)]',
  winamp: 'rounded-md border border-[#68696a] bg-[#262729] p-2 font-mono shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_22px_rgba(0,0,0,0.32)]'
};

const buttonByDeck: Record<DeckMode, string> = {
  modern: 'rounded-full text-muted hover:bg-surface-2 hover:text-ink',
  vinyl: 'rounded-full border border-[#b8aa89]/20 bg-[#3b3933] text-[#ded5c0] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-[#4b483f]',
  cassette: 'rounded-md border border-[#b1b1a3]/35 bg-[#d2d1c5] text-[#252827] shadow-[0_2px_0_#767a77] hover:bg-[#ece9d9] active:translate-y-px',
  cd: 'rounded-full border border-white/20 bg-[#30363b] text-[#dce3e6] hover:bg-[#40474e]',
  winamp: 'rounded-sm border border-[#4e5050] bg-[#333537] text-[#d9d8d1] hover:border-[#9eaf7c] hover:text-[#b4c58e]'
};

const playButtonByDeck: Record<DeckMode, string> = {
  modern: 'rounded-full bg-ink text-canvas shadow-sm hover:scale-105 hover:bg-ink/90',
  vinyl: 'rounded-full border border-[#e2d5b5]/40 bg-[#d0c3a2] text-[#26241f] shadow-[0_3px_8px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.55)] hover:bg-[#e2d6b7]',
  cassette: 'rounded-md border border-[#2d302f] bg-[#222625] text-[#e2e1d5] shadow-[0_2px_0_#121414] hover:bg-[#111414]',
  cd: 'rounded-full border border-white/50 bg-[#dce1e2] text-[#191d21] shadow-[0_3px_9px_rgba(0,0,0,0.3)] hover:bg-white',
  winamp: 'rounded-sm border border-[#7f9160] bg-[#9caf76] font-mono text-[#1b2117] shadow-[0_2px_0_#4d5a39] hover:bg-[#b2c58a]'
};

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
    removeFromQueue,
    moveQueueItem,
    clearQueue,
    sleepTimerOption,
    setSleepTimer,
    startSmartRadio,
    showLyrics,
    showQueue,
    toggleLyrics,
    toggleQueue
  } = usePlayer();

  const {
    isSongLiked,
    toggleLikeSong,
    isSongDownloaded,
    toggleDownloadSong,
    openShareModal,
    userPreferences,
    updatePreferences
  } = useLibrary();

  const [panel, setPanel] = useState<Panel>('queue');
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [isVibeCardOpen, setIsVibeCardOpen] = useState(false);

  useEffect(() => {
    if (!isExpanded) return;
    if (showLyrics) setPanel('lyrics');
    else if (showQueue) setPanel('queue');
    if (showLyrics) toggleLyrics(false);
    if (showQueue) toggleQueue(false);
  }, [isExpanded, showLyrics, showQueue, toggleLyrics, toggleQueue]);

  if (!isExpanded || !currentTrack) return null;

  const isLiked = isSongLiked(currentTrack.id);
  const isDownloaded = isSongDownloaded(currentTrack.id);
  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const deckMode = userPreferences.deckMode;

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

  const selectPanel = (nextPanel: Panel) => {
    setPanel(nextPanel);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto overflow-x-hidden bg-canvas animate-fade-in"
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <img
          src={currentTrack.artwork}
          alt=""
          className={cn(
            'h-full w-full scale-110 object-cover blur-3xl transition-all duration-700',
            userPreferences.reactiveBackground
              ? 'scale-125 opacity-35 saturate-90 brightness-90'
              : 'opacity-[0.08] saturate-50'
          )}
        />
        <div
          className={cn(
            'absolute inset-0 transition-colors duration-700',
            userPreferences.reactiveBackground
              ? 'bg-gradient-to-b from-canvas/45 via-canvas/70 to-canvas/95'
              : 'bg-canvas/95'
          )}
        />
      </div>

      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
        <IconButton label="Close full screen player" onClick={() => toggleExpanded(false)}>
          <ChevronDown size={22} />
        </IconButton>

        <div className="min-w-0 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-faint">
            Now playing
          </p>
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

      <main className="relative z-10 mx-auto w-full max-w-[1640px] flex-1 px-4 pb-8 pt-2 sm:px-6 lg:px-8">
        <div className="grid min-h-[min(74vh,760px)] grid-cols-1 items-center gap-8 md:grid-cols-2 xl:grid-cols-[minmax(250px,0.9fr)_minmax(340px,1fr)_minmax(290px,0.88fr)] xl:gap-8">
          <section className="mx-auto w-full max-w-[min(78vw,440px)] md:max-w-none">
            <div className="aspect-square w-full">
              <RetroDeck
                mode={deckMode}
                artwork={currentTrack.artwork}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                queue={queue}
                visualizerMode={userPreferences.visualizerMode}
                title={currentTrack.title}
                artistName={currentTrack.artistName}
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              {deckMode !== 'winamp' && (
                <button
                  type="button"
                  onClick={() => setShowVisualizer(value => !value)}
                  aria-pressed={showVisualizer}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface/75 px-4 py-2 text-xs font-medium text-muted backdrop-blur transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Activity size={14} className={showVisualizer ? 'text-accent' : ''} />
                  {showVisualizer ? 'Hide visualizer' : 'Show visualizer'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsVibeCardOpen(true)}
                className="flex items-center justify-center gap-1.5 rounded-full border border-line bg-surface/75 px-3 py-2 text-xs font-medium text-muted backdrop-blur transition-colors hover:border-accent/40 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Sparkles size={14} className="text-accent" />
                Vibe card
              </button>
            </div>

            {showVisualizer && deckMode !== 'winamp' && (
              <div className="mt-3 h-20 overflow-hidden rounded-xl border border-line bg-surface/75 p-2 backdrop-blur">
                <LiveVisualizer
                  mode={userPreferences.visualizerMode}
                  isPlaying={isPlaying}
                  className="h-full w-full"
                />
              </div>
            )}
          </section>

          <section className="min-w-0">
            <p className="text-xs uppercase tracking-[0.16em] text-faint">
              {currentTrack.genre} · {currentTrack.year}
            </p>
            <h1 className="text-serif mt-2 break-words text-[clamp(2rem,4vw,3.2rem)] leading-[1.08] text-ink">
              {currentTrack.title}
            </h1>
            <p className="mt-2 text-base text-muted">{currentTrack.artistName}</p>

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

            <div
              className={cn(
                'mt-4 flex items-center justify-between',
                surfaceByDeck[deckMode]
              )}
              aria-label={`${DECKS.find(deck => deck.id === deckMode)?.name} playback controls`}
            >
              <button
                type="button"
                onClick={() => toggleShuffle()}
                aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
                aria-pressed={shuffle}
                className={cn('flex h-10 w-10 items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', buttonByDeck[deckMode], shuffle && 'text-accent')}
              >
                <Shuffle size={18} />
              </button>
              <button
                type="button"
                onClick={prevTrack}
                aria-label="Previous track"
                className={cn('flex h-10 w-10 items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', buttonByDeck[deckMode])}
              >
                <SkipBack size={20} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className={cn(
                  'flex h-12 w-12 items-center justify-center transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                  playButtonByDeck[deckMode]
                )}
              >
                {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={nextTrack}
                aria-label="Next track"
                className={cn('flex h-10 w-10 items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', buttonByDeck[deckMode])}
              >
                <SkipForward size={20} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={toggleRepeat}
                aria-label={repeat === 'one' ? 'Repeat one track' : repeat === 'all' ? 'Repeat queue' : 'Disable repeat'}
                aria-pressed={repeat !== 'off'}
                className={cn('flex h-10 w-10 items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent', buttonByDeck[deckMode], repeat !== 'off' && 'text-accent')}
              >
                {repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <IconButton label={isMuted ? 'Unmute' : 'Mute'} size="sm" onClick={toggleMute}>
                <VolumeIcon size={18} />
              </IconButton>
              <Scrubber
                value={isMuted ? 0 : volume}
                max={1}
                step={0.01}
                onChange={setVolume}
                label="Volume"
                tone={deckMode === 'vinyl' || deckMode === 'cassette' ? 'ink' : 'accent'}
                className="max-w-[220px]"
              />
              <span className="text-[10px] text-faint">{Math.round(volume * 100)}%</span>
            </div>
          </section>

          <section className="flex h-[min(62vh,640px)] min-h-[400px] flex-col overflow-hidden rounded-2xl border border-line bg-surface/85 shadow-[0_16px_48px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl md:col-span-2 xl:col-span-1">
            <header className="shrink-0 border-b border-line p-3 sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                    Listening panel
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-ink">
                    {panel === 'queue' ? 'Up next' : 'Lyrics'}
                  </h2>
                </div>
                {panel === 'queue' && queue.length > 0 && (
                  <button
                    type="button"
                    onClick={clearQueue}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-danger focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <Trash2 size={13} />
                    Clear queue
                  </button>
                )}
              </div>

              <div role="tablist" aria-label="Listening panel" className="mt-3 flex rounded-xl bg-surface-2 p-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={panel === 'queue'}
                  onClick={() => selectPanel('queue')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent',
                    panel === 'queue' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
                  )}
                >
                  <ListMusic size={14} />
                  Up Next <span className="tabular-nums text-faint">{queue.length}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={panel === 'lyrics'}
                  onClick={() => selectPanel('lyrics')}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent',
                    panel === 'lyrics' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
                  )}
                >
                  <Mic2 size={14} />
                  Lyrics
                </button>
              </div>
            </header>

            {panel === 'queue' ? (
              <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-3">
                <div className="mb-3 flex items-center gap-3 rounded-xl bg-surface-2 p-2.5">
                  <img
                    src={currentTrack.artwork}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-accent">Now playing</p>
                    <p className="truncate text-sm font-medium text-ink">{currentTrack.title}</p>
                    <p className="truncate text-xs text-muted">{currentTrack.artistName}</p>
                  </div>
                  <span className="text-xs tabular-nums text-faint">{formatDuration(currentTime)}</span>
                </div>

                {queue.length === 0 ? (
                  <div className="flex h-[min(32vh,300px)] flex-col items-center justify-center px-6 text-center">
                    <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-faint">
                      <ListMusic size={20} />
                    </span>
                    <p className="text-sm font-semibold text-ink">Your queue is empty</p>
                    <p className="mt-1 max-w-xs text-sm text-muted">
                      Add tracks from an album or playlist, or start a radio.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {queue.map((song, index) => (
                      <li
                        key={`${song.id}-${index}`}
                        className="group flex items-center gap-2 rounded-xl px-2 py-2 transition-colors hover:bg-surface-2"
                      >
                        <button
                          type="button"
                          onClick={() => playTrack(song, queue)}
                          aria-label={`Play ${song.title}`}
                          className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          <img
                            src={song.artwork}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-ink">{song.title}</p>
                          <p className="truncate text-[11px] text-muted">{song.artistName}</p>
                        </div>
                        <span className="hidden text-[10px] tabular-nums text-faint sm:block">
                          {formatDuration(song.duration)}
                        </span>
                        <div className="flex shrink-0 items-center opacity-100 sm:opacity-70 sm:group-hover:opacity-100">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveQueueItem(index, 'up')}
                            aria-label={`Move ${song.title} up`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-faint hover:bg-surface-3 hover:text-ink disabled:opacity-25"
                          >
                            <ChevronUp size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={index === queue.length - 1}
                            onClick={() => moveQueueItem(index, 'down')}
                            aria-label={`Move ${song.title} down`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-faint hover:bg-surface-3 hover:text-ink disabled:opacity-25"
                          >
                            <ChevronDown size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromQueue(index)}
                            aria-label={`Remove ${song.title} from queue`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-faint hover:bg-surface-3 hover:text-danger"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div role="tabpanel" className="min-h-0 flex-1 p-3">
                <LyricsView song={currentTrack} className="h-full min-h-0" isImmersive />
              </div>
            )}
          </section>
        </div>

        <section className="mx-auto mt-7 max-w-[1640px] border-t border-line pt-5" aria-label="Player deck selection">
          <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Player Deck</h2>
              <p className="mt-1 text-xs text-muted">Change the listening experience. Playback stays the same.</p>
            </div>
          </div>
          <div
            className="no-scrollbar grid grid-flow-col auto-cols-[minmax(132px,150px)] gap-2 overflow-x-auto pb-1 sm:auto-cols-[minmax(150px,1fr)] sm:grid-flow-row sm:grid-cols-5 sm:overflow-visible"
            role="group"
            aria-label="Choose player deck"
          >
            {DECKS.map(deck => {
              const selected = deckMode === deck.id;
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => updatePreferences({ deckMode: deck.id })}
                  aria-pressed={selected}
                  className={cn(
                    'group/deck min-w-0 overflow-hidden rounded-lg border text-left transition-[border-color,background-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    selected
                      ? 'border-accent bg-accent/[0.07]'
                      : 'border-line bg-surface/45 hover:border-line-strong hover:bg-surface/70'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="relative flex h-[92px] items-center justify-center overflow-hidden border-b border-line bg-surface-2/70"
                  >
                    <span className="h-[78px] w-[78px] shrink-0 transition-transform duration-200 group-hover/deck:scale-[1.025]">
                      <RetroDeck
                        artwork={currentTrack.artwork}
                        title={currentTrack.title}
                        artistName={currentTrack.artistName}
                        isPlaying={isPlaying && selected}
                        currentTime={currentTime}
                        duration={duration}
                        queue={queue}
                        visualizerMode={userPreferences.visualizerMode}
                        mode={deck.id}
                      />
                    </span>
                  </span>
                  <span className="flex items-center justify-between gap-2 px-3 py-2.5">
                    <span className="min-w-0">
                      <span className={cn('block text-xs font-semibold', selected ? 'text-ink' : 'text-muted')}>
                        {deck.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-faint">{deck.caption}</span>
                    </span>
                    {selected && (
                      <CheckCircle2 size={15} className="shrink-0 text-accent" aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <VibeCardModal
        song={currentTrack}
        isOpen={isVibeCardOpen}
        onClose={() => setIsVibeCardOpen(false)}
        lyricSnippet={currentTrack.lyrics?.[0]?.text}
      />
    </div>
  );
};
