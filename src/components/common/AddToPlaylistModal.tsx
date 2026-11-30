import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { Song } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { IconButton } from '../ui/Button';
import { cn } from '../../utils/cn';

interface AddToPlaylistModalProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  song,
  isOpen,
  onClose
}) => {
  const { userPlaylists, addSongToPlaylist, createPlaylist } = useLibrary();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  if (!isOpen || !song) return null;

  const addToPlaylist = (playlistId: string) => {
    addSongToPlaylist(playlistId, song.id);
    onClose();
  };

  const createAndAdd = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newPlaylistName.trim()) return;
    const playlist = createPlaylist(newPlaylistName.trim());
    addSongToPlaylist(playlist.id, song.id);
    setNewPlaylistName('');
    setIsCreating(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close add to playlist"
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-to-playlist-title"
        className="relative w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 shadow-floating animate-slide-up sm:rounded-2xl sm:animate-scale-in"
      >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0">
            <h2 id="add-to-playlist-title" className="text-base font-semibold text-ink">
              Add to playlist
            </h2>
            <p className="mt-0.5 truncate text-sm text-muted">
              {song.title} · {song.artistName}
            </p>
          </div>
          <IconButton label="Close" size="sm" onClick={onClose}>
            <X size={17} />
          </IconButton>
        </div>

        <div className="no-scrollbar my-3 max-h-64 space-y-0.5 overflow-y-auto">
          {userPlaylists.length === 0 ? (
            <p className="px-1 py-6 text-center text-sm text-muted">
              You have no playlists yet — create one below.
            </p>
          ) : (
            userPlaylists.map(playlist => {
              const alreadyAdded = playlist.trackIds.includes(song.id);
              return (
                <button
                  key={playlist.id}
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => addToPlaylist(playlist.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors',
                    alreadyAdded
                      ? 'text-faint'
                      : 'text-ink hover:bg-surface-2'
                  )}
                >
                  <img
                    src={playlist.artwork}
                    alt=""
                    className="h-9 w-9 shrink-0 rounded-md object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{playlist.name}</span>
                    <span className="block text-xs text-muted">
                      {playlist.trackIds.length} tracks
                    </span>
                  </span>
                  {alreadyAdded && <Check size={15} className="shrink-0 text-accent" />}
                </button>
              );
            })
          )}
        </div>

        {isCreating ? (
          <form onSubmit={createAndAdd} className="space-y-2 border-t border-line pt-3">
            <input
              type="text"
              autoFocus
              placeholder="Playlist name"
              aria-label="New playlist name"
              value={newPlaylistName}
              onChange={event => setNewPlaylistName(event.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-canvas px-3 text-sm text-ink placeholder:text-faint focus:border-line-strong focus:outline-none focus-visible:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newPlaylistName.trim()}
                className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-canvas transition-colors hover:bg-ink/90 disabled:opacity-40"
              >
                Create & add
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong py-2.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <Plus size={14} />
            New playlist
          </button>
        )}
      </div>
    </div>
  );
};
