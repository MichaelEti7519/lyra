import React, { useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  CheckCircle2,
  Heart,
  Loader2,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Share2,
  WifiOff
} from 'lucide-react';
import { Song, ActiveView } from '../../types';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { formatDuration } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { Menu, MenuItem } from '../ui/Menu';

interface TrackRowProps {
  song: Song;
  index: number;
  playlistContext?: Song[];
  showAlbum?: boolean;
  downloadedOverride?: boolean;
  onNavigate?: (view: ActiveView, entityId?: string) => void;
  onAddToPlaylistClick?: (song: Song) => void;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  song,
  index,
  playlistContext,
  showAlbum = true,
  downloadedOverride,
  onNavigate,
  onAddToPlaylistClick
}) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayer();
  const {
    isSongLiked,
    toggleLikeSong,
    userPlaylists,
    addSongToPlaylist,
    isOfflineMode,
    isSongDownloaded,
    isSongDownloading,
    toggleDownloadSong,
    openShareModal
  } = useLibrary();

  const [toast, setToast] = useState<string | null>(null);

  const isCurrent = currentTrack?.id === song.id;
  const isLiked = isSongLiked(song.id);
  const isDownloaded = downloadedOverride ?? isSongDownloaded(song.id);
  const isDownloading = isSongDownloading(song.id);
  const isPlayable = !isOfflineMode || isDownloaded;

  const triggerToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  };

  const handlePlay = () => {
    if (!isPlayable) {
      triggerToast('Not available offline');
      return;
    }
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(song, playlistContext);
    }
  };

  const handleLike = () => toggleLikeSong(song.id);

  const handleDownload = () => {
    toggleDownloadSong(song.id);
    triggerToast(isDownloaded ? 'Removed download' : 'Saved for offline');
  };

  const handleShare = () => {
    openShareModal({
      type: 'song',
      id: song.id,
      title: song.title,
      subtitle: `${song.artistName} · ${song.albumTitle}`,
      artwork: song.artwork,
      url: window.location.href,
      genre: song.genre
    });
  };

  const menuItems: MenuItem[] = [
    { label: 'Add to playlist', icon: Plus, onSelect: () => onAddToPlaylistClick?.(song) },
    {
      label: isDownloaded ? 'Remove download' : 'Download',
      icon: isDownloaded ? CheckCircle2 : ArrowDownToLine,
      onSelect: handleDownload
    },
    { label: 'Share', icon: Share2, onSelect: handleShare, separatorBefore: true },
    ...(userPlaylists.length
      ? [
          {
            label: `Quick add · ${userPlaylists[0].name}`,
            icon: Check,
            disabled: userPlaylists[0].trackIds.includes(song.id),
            separatorBefore: true,
            onSelect: () => {
              addSongToPlaylist(userPlaylists[0].id, song.id);
              triggerToast(`Added to ${userPlaylists[0].name}`);
            }
          }
        ]
      : [])
  ];

  return (
    <div
      className={cn(
        'group relative flex items-center gap-3 rounded-lg px-2 py-2 transition-colors',
        isCurrent ? 'bg-accent/10' : 'hover:bg-surface-2',
        !isPlayable && 'opacity-50'
      )}
    >
      {toast && (
        <span
          role="status"
          className="pointer-events-none absolute right-2 top-0 z-20 -translate-y-full rounded-md border border-line bg-surface px-2 py-1 text-xs text-ink shadow-floating animate-fade-in"
        >
          {toast}
        </span>
      )}

      {/* Full-row play target keeps the whole row clickable without div onClick. */}
      <button
        type="button"
        onClick={handlePlay}
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 rounded-lg"
      />

      <button
        type="button"
        onClick={handlePlay}
        aria-label={
          isCurrent && isPlaying ? `Pause ${song.title}` : `Play ${song.title} by ${song.artistName}`
        }
        className="relative z-10 flex h-8 w-6 shrink-0 items-center justify-center rounded-md text-faint transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {isCurrent && isPlaying ? (
          <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            <span className="lyra-eq-bar h-3 w-[2px] rounded-full bg-accent" />
            <span
              className="lyra-eq-bar h-2 w-[2px] rounded-full bg-accent"
              style={{ animationDelay: '160ms' }}
            />
            <span
              className="lyra-eq-bar h-3.5 w-[2px] rounded-full bg-accent"
              style={{ animationDelay: '320ms' }}
            />
          </span>
        ) : isOfflineMode && !isDownloaded ? (
          <WifiOff size={13} className="text-faint" aria-hidden="true" />
        ) : (
          <>
            <span
              className={cn(
                'text-xs tabular-nums group-hover:opacity-0',
                isCurrent ? 'text-accent' : 'text-faint'
              )}
            >
              {index + 1}
            </span>
            <Play
              size={13}
              fill="currentColor"
              aria-hidden="true"
              className="absolute text-ink opacity-0 transition-opacity group-hover:opacity-100"
            />
          </>
        )}
      </button>

      <div className="relative z-10 h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-2">
        <img src={song.artwork} alt="" loading="lazy" className="h-full w-full object-cover" />
      </div>

      <div className="pointer-events-none relative z-10 min-w-0 flex-1">
        <p
          className={cn(
            'flex items-center gap-1.5 truncate text-sm font-medium',
            isCurrent ? 'text-accent' : 'text-ink'
          )}
        >
          <span className="truncate">{song.title}</span>
          {isDownloading ? (
            <Loader2
              size={13}
              className="shrink-0 animate-spin text-accent"
              aria-label="Downloading audio"
            />
          ) : isDownloaded ? (
            <CheckCircle2
              size={13}
              className="shrink-0 text-highlight"
              aria-label="Downloaded"
            />
          ) : null}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted">
          <button
            type="button"
            onClick={() => onNavigate?.('artist', song.artistId)}
            className="pointer-events-auto truncate hover:text-ink hover:underline"
          >
            {song.artistName}
          </button>
          <span aria-hidden="true" className="text-faint">
            ·
          </span>
          <span className="truncate text-faint">{song.genre}</span>
        </p>
      </div>

      {showAlbum && (
        <button
          type="button"
          onClick={() => onNavigate?.('album', song.albumId)}
          className="relative z-10 hidden min-w-0 flex-1 truncate text-left text-xs text-muted hover:text-ink hover:underline lg:block"
        >
          {song.albumTitle}
        </button>
      )}

      <div className="relative z-10 flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          aria-label={isDownloading ? 'Downloading...' : isDownloaded ? 'Remove download' : 'Download for offline'}
          title={isDownloading ? 'Downloading...' : isDownloaded ? 'Downloaded (click to remove)' : 'Download for offline'}
          className={cn(
            'hidden h-8 w-8 items-center justify-center rounded-full transition-colors sm:flex',
            isDownloading
              ? 'cursor-wait text-accent'
              : isDownloaded
              ? 'text-highlight hover:bg-surface-3'
              : 'text-faint opacity-0 group-hover:opacity-100 hover:bg-surface-3 hover:text-ink'
          )}
        >
          {isDownloading ? (
            <Loader2 size={15} className="animate-spin text-accent" />
          ) : isDownloaded ? (
            <CheckCircle2 size={16} />
          ) : (
            <ArrowDownToLine size={15} />
          )}
        </button>

        <button
          type="button"
          onClick={handleLike}
          aria-label={isLiked ? `Unlike ${song.title}` : `Like ${song.title}`}
          aria-pressed={isLiked}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-surface-3',
            isLiked ? 'text-accent' : 'text-faint hover:text-ink'
          )}
        >
          <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
        </button>

        <span className="hidden w-10 text-right text-xs tabular-nums text-faint sm:block">
          {formatDuration(song.duration)}
        </span>

        <Menu
          align="end"
          items={menuItems}
          trigger={
            <button
              type="button"
              aria-label={`More options for ${song.title}`}
              className="flex h-8 w-8 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-ink"
            >
              <MoreHorizontal size={16} />
            </button>
          }
        />
      </div>
    </div>
  );
};
