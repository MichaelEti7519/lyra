import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  Check,
  CheckCircle2,
  Edit3,
  Play,
  Radio,
  Share2,
  Shuffle,
  Trash2,
  X
} from 'lucide-react';
import { ActiveView, Song } from '../types';
import { SONGS, PLAYLISTS } from '../data/musicData';
import { usePlayer } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { TrackRow } from '../components/common/TrackRow';
import { Button, IconButton } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDuration } from '../utils/formatters';

interface PlaylistPageProps {
  playlistId: string;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
}

export const PlaylistPage: React.FC<PlaylistPageProps> = ({
  playlistId,
  onNavigate,
  onOpenAddToPlaylist
}) => {
  const {
    allPlaylists,
    renamePlaylist,
    deletePlaylist,
    removeSongFromPlaylist,
    isPlaylistDownloaded,
    toggleDownloadPlaylist,
    openShareModal
  } = useLibrary();
  const { playTrack, toggleShuffle, startSmartRadio } = usePlayer();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const playlist = allPlaylists.find(entry => entry.id === playlistId) ?? PLAYLISTS[0];
  const playlistSongs = SONGS.filter(song => playlist.trackIds.includes(song.id));
  const totalDuration = playlistSongs.reduce((total, song) => total + song.duration, 0);
  const isDownloaded = isPlaylistDownloaded(playlist.id);

  const play = (shuffleMode = false) => {
    if (playlistSongs.length === 0) return;
    if (shuffleMode) {
      toggleShuffle();
      playTrack(playlistSongs[Math.floor(Math.random() * playlistSongs.length)], playlistSongs);
    } else {
      playTrack(playlistSongs[0], playlistSongs);
    }
  };

  const saveName = () => {
    if (nameInput.trim()) renamePlaylist(playlist.id, nameInput.trim());
    setIsEditing(false);
  };

  const share = () =>
    openShareModal({
      type: 'playlist',
      id: playlist.id,
      title: playlist.name,
      subtitle: `${playlist.creator} · ${playlistSongs.length} tracks`,
      artwork: playlist.artwork,
      url: window.location.href
    });

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('library')}
        className="-ml-1 flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 text-xs font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={14} />
        Back to library
      </button>

      <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface">
        <img
          src={playlist.artwork}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-3xl"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/40" />

        <div className="relative flex flex-col gap-6 p-5 sm:p-7 md:flex-row md:items-end md:gap-8 lg:p-8">
          <div className="mx-auto w-40 shrink-0 sm:w-48 md:mx-0 md:w-52">
            <img
              src={playlist.artwork}
              alt={playlist.name}
              className="aspect-square w-full rounded-xl object-cover shadow-floating"
            />
          </div>

          <div className="min-w-0 flex-1 text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent md:justify-start">
              <span>Playlist</span>
              {playlist.isUserCreated && <span className="text-faint">· Yours</span>}
              {isDownloaded && (
                <span className="inline-flex items-center gap-1 text-highlight">
                  <CheckCircle2 size={12} />
                  Offline
                </span>
              )}
            </div>

            {isEditing ? (
              <div className="mt-2 flex items-center gap-1.5">
                <input
                  type="text"
                  value={nameInput}
                  onChange={event => setNameInput(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter') saveName();
                    if (event.key === 'Escape') setIsEditing(false);
                  }}
                  autoFocus
                  aria-label="Playlist name"
                  className="text-serif h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-canvas px-3 text-[26px] text-ink focus:outline-none focus-visible:outline-none"
                />
                <IconButton label="Save name" size="md" onClick={saveName}>
                  <Check size={16} />
                </IconButton>
                <IconButton label="Cancel rename" size="md" onClick={() => setIsEditing(false)}>
                  <X size={16} />
                </IconButton>
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-center gap-2 md:justify-start">
                <h1 className="text-serif min-w-0 truncate text-[30px] leading-[1.08] text-ink sm:text-[40px] lg:text-[46px]">
                  {playlist.name}
                </h1>
                {playlist.isUserCreated && (
                  <IconButton
                    label="Rename playlist"
                    size="sm"
                    onClick={() => {
                      setNameInput(playlist.name);
                      setIsEditing(true);
                    }}
                  >
                    <Edit3 size={15} />
                  </IconButton>
                )}
              </div>
            )}

            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted md:mx-0">
              {playlist.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-faint md:justify-start">
              <span className="font-medium text-ink">{playlist.creator}</span>
              <span aria-hidden="true">·</span>
              <span>
                {playlistSongs.length} tracks, {formatDuration(totalDuration)}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <Button onClick={() => play()} disabled={playlistSongs.length === 0}>
                <Play size={15} fill="currentColor" className="ml-0.5" />
                Play
              </Button>
              <IconButton
                label="Shuffle playlist"
                size="lg"
                className="border border-line bg-surface-2 hover:bg-surface-3"
                disabled={playlistSongs.length === 0}
                onClick={() => play(true)}
              >
                <Shuffle size={16} />
              </IconButton>
              <IconButton
                label={isDownloaded ? 'Remove download' : 'Download playlist'}
                size="lg"
                active={isDownloaded}
                aria-pressed={isDownloaded}
                className="border border-line bg-surface-2 hover:bg-surface-3"
                onClick={() => toggleDownloadPlaylist(playlist.id)}
              >
                {isDownloaded ? <CheckCircle2 size={16} /> : <ArrowDownToLine size={16} />}
              </IconButton>
              <IconButton
                label="Start radio from this playlist"
                size="lg"
                className="border border-line bg-surface-2 hover:bg-surface-3"
                disabled={playlistSongs.length === 0}
                onClick={() => startSmartRadio(playlistSongs[0])}
              >
                <Radio size={16} />
              </IconButton>
              <IconButton
                label="Share playlist"
                size="lg"
                className="border border-line bg-surface-2 hover:bg-surface-3"
                onClick={share}
              >
                <Share2 size={16} />
              </IconButton>
              {playlist.isUserCreated && (
                <IconButton
                  label="Delete playlist"
                  size="lg"
                  className="border border-line bg-surface-2 text-danger hover:bg-danger/10"
                  onClick={() => {
                    deletePlaylist(playlist.id);
                    onNavigate('library');
                  }}
                >
                  <Trash2 size={16} />
                </IconButton>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between px-2 pb-1 text-xs font-medium text-faint">
          <span>Tracks</span>
          <span className="hidden sm:block">Duration</span>
        </div>

        {playlistSongs.length === 0 ? (
          <EmptyState
            icon={Play}
            title="This playlist is empty"
            description="Find tracks you love and add them from any track menu."
            action={
              <Button size="sm" onClick={() => onNavigate('search')}>
                Search the catalogue
              </Button>
            }
          />
        ) : (
          <div className="rounded-xl border border-line bg-surface p-2">
            {playlistSongs.map((song, index) => (
              <div key={song.id} className="group/item flex items-center gap-1">
                <div className="min-w-0 flex-1">
                  <TrackRow
                    song={song}
                    index={index}
                    playlistContext={playlistSongs}
                    onNavigate={onNavigate}
                    onAddToPlaylistClick={onOpenAddToPlaylist}
                  />
                </div>
                {playlist.isUserCreated && (
                  <button
                    type="button"
                    onClick={() => removeSongFromPlaylist(playlist.id, song.id)}
                    aria-label={`Remove ${song.title} from playlist`}
                    className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-faint opacity-100 transition-colors hover:bg-surface-3 hover:text-danger sm:opacity-0 sm:group-hover/item:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
