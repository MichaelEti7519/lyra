import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ListMusic,
  Moon,
  Music,
  Play,
  Radio,
  Trash2,
  X
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { formatDuration } from '../../utils/formatters';
import { IconButton } from '../ui/Button';
import { Menu } from '../ui/Menu';
import { cn } from '../../utils/cn';

interface QueueDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type QueueTab = 'queue' | 'history';

export const QueueDrawer: React.FC<QueueDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentTrack,
    queue,
    history,
    playTrack,
    removeFromQueue,
    clearQueue,
    moveQueueItem,
    sleepTimerOption,
    sleepTimerRemaining,
    setSleepTimer,
    startSmartRadio
  } = usePlayer();

  const [tab, setTab] = useState<QueueTab>('queue');

  if (!isOpen) return null;

  const sleepLabel =
    sleepTimerRemaining !== null
      ? `${Math.floor(sleepTimerRemaining / 60)}:${String(sleepTimerRemaining % 60).padStart(2, '0')}`
      : sleepTimerOption === 'end_of_track'
        ? 'End of track'
        : sleepTimerOption !== null
          ? `${sleepTimerOption} min`
          : 'Off';

  const sleepOptions: Array<{ label: string; value: number | 'end_of_track' | null }> = [
    { label: 'Off', value: null },
    { label: '15 minutes', value: 15 },
    { label: '30 minutes', value: 30 },
    { label: '45 minutes', value: 45 },
    { label: 'End of track', value: 'end_of_track' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close queue"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Playback queue"
        className="relative flex h-full w-full max-w-md flex-col border-l border-line bg-surface animate-slide-up sm:animate-fade-in"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <h2 className="text-sm font-semibold text-ink">Queue</h2>
          <IconButton label="Close queue" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <div className="space-y-3 border-b border-line p-4">
          <div className="flex rounded-lg bg-surface-2 p-1 text-xs font-medium">
            {(
              [
                { id: 'queue', label: `Up next (${queue.length})` },
                { id: 'history', label: 'History' }
              ] as const
            ).map(option => (
              <button
                key={option.id}
                type="button"
                onClick={() => setTab(option.id)}
                aria-pressed={tab === option.id}
                className={cn(
                  'flex-1 rounded-md px-3 py-1.5 transition-colors',
                  tab === option.id ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {currentTrack && (
            <div className="flex items-center gap-3 rounded-xl bg-surface-2 p-2.5">
              <img
                src={currentTrack.artwork}
                alt=""
                className="h-11 w-11 shrink-0 rounded-md object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-faint">
                  Now playing
                </p>
                <p className="truncate text-sm font-medium text-ink">{currentTrack.title}</p>
                <p className="truncate text-xs text-muted">{currentTrack.artistName}</p>
              </div>
              <span className="text-xs tabular-nums text-faint">
                {formatDuration(currentTrack.duration)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <Menu
              align="start"
              items={sleepOptions.map(option => ({
                label: option.label,
                icon: Moon,
                onSelect: () => setSleepTimer(option.value)
              }))}
              trigger={
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-ink"
                >
                  <Moon size={13} />
                  Sleep timer · {sleepLabel}
                </button>
              }
            />

            <button
              type="button"
              onClick={() => currentTrack && startSmartRadio(currentTrack)}
              disabled={!currentTrack}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent/10 disabled:opacity-40"
            >
              <Radio size={13} />
              Start radio
            </button>
          </div>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto p-2">
          {tab === 'queue' ? (
            <>
              {queue.length > 0 && (
                <div className="flex items-center justify-between px-2 py-2">
                  <span className="text-xs text-faint">{queue.length} tracks waiting</span>
                  <button
                    type="button"
                    onClick={clearQueue}
                    className="flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-danger"
                  >
                    <Trash2 size={12} />
                    Clear
                  </button>
                </div>
              )}

              {queue.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-faint">
                    <Music size={20} />
                  </span>
                  <p className="text-sm font-semibold text-ink">Your queue is empty</p>
                  <p className="mt-1 text-sm text-muted">
                    Add tracks from any album or playlist, or start a radio.
                  </p>
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {queue.map((song, index) => (
                    <li
                      key={`${song.id}-${index}`}
                      className="group flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-surface-2"
                    >
                      <button
                        type="button"
                        onClick={() => playTrack(song)}
                        aria-label={`Play ${song.title}`}
                        className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-surface-2"
                      >
                        <img src={song.artwork} alt="" className="h-full w-full object-cover" />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
                          <Play size={12} fill="currentColor" />
                        </span>
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{song.title}</p>
                        <p className="truncate text-xs text-muted">{song.artistName}</p>
                      </div>

                      <span className="hidden shrink-0 text-xs tabular-nums text-faint sm:block">
                        {formatDuration(song.duration)}
                      </span>

                      <div className="flex shrink-0 items-center">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveQueueItem(index, 'up')}
                          aria-label="Move up"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-25"
                        >
                          <ChevronUp size={14} />
                        </button>
                        <button
                          type="button"
                          disabled={index === queue.length - 1}
                          onClick={() => moveQueueItem(index, 'down')}
                          aria-label="Move down"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-25"
                        >
                          <ChevronDown size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromQueue(index)}
                          aria-label={`Remove ${song.title} from queue`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-danger"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <>
              {history.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-faint">
                    <ListMusic size={20} />
                  </span>
                  <p className="text-sm font-semibold text-ink">Nothing played yet</p>
                  <p className="mt-1 text-sm text-muted">Tracks you play will appear here.</p>
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {history.map((song, index) => (
                    <li key={`${song.id}-history-${index}`}>
                      <button
                        type="button"
                        onClick={() => playTrack(song)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-2"
                      >
                        <img
                          src={song.artwork}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-md object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">
                            {song.title}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {song.artistName}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs tabular-nums text-faint">
                          {formatDuration(song.duration)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
