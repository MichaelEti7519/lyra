import React, { useState, useEffect } from 'react';
import {
  ArrowDownToLine,
  Check,
  Edit3,
  Heart,
  ListMusic,
  MoreHorizontal,
  Play,
  Plus,
  Shuffle,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { ActiveView, Song, Playlist } from '../types';
import { SONGS, ALBUMS, ARTISTS } from '../data/musicData';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { TrackRow } from '../components/common/TrackRow';
import { MediaCard } from '../components/ui/MediaCard';
import { ArtistCard } from '../components/common/ArtistCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { Menu } from '../components/ui/Menu';
import { EmptyState } from '../components/ui/EmptyState';
import { cn } from '../utils/cn';

export type LibraryTab = 'all' | 'liked' | 'downloads' | 'playlists' | 'albums' | 'artists';

interface LibraryPageProps {
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  showOnlyLiked?: boolean;
  initialTab?: LibraryTab;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  onNavigate,
  onOpenAddToPlaylist,
  showOnlyLiked = false,
  initialTab
}) => {
  const [activeTab, setActiveTab] = useState<LibraryTab>(
    showOnlyLiked ? 'liked' : (initialTab || 'all')
  );
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(null);
  const [editingPlaylistName, setEditingPlaylistName] = useState('');
  const [confirmClearDownloads, setConfirmClearDownloads] = useState(false);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const {
    likedSongIds,
    savedAlbumIds,
    followedArtistIds,
    userPlaylists,
    allPlaylists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    downloadedSongIds,
    downloadedAlbumIds,
    storageUsage,
    clearAllDownloads,
    openShareModal
  } = useLibrary();

  const { playTrack, toggleShuffle } = usePlayer();

  const likedSongs = SONGS.filter(song => likedSongIds.includes(song.id));
  const savedAlbums = ALBUMS.filter(album => savedAlbumIds.includes(album.id));
  const followedArtists = ARTISTS.filter(artist => followedArtistIds.includes(artist.id));
  const unFollowedArtists = ARTISTS.filter(artist => !followedArtistIds.includes(artist.id));
  const downloadedSongs = SONGS.filter(song => downloadedSongIds.includes(song.id));
  const downloadedAlbums = ALBUMS.filter(album => downloadedAlbumIds.includes(album.id));

  const tabs: Array<{ id: LibraryTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: 0 },
    { id: 'liked', label: 'Liked', count: likedSongs.length },
    { id: 'downloads', label: 'Downloads', count: downloadedSongs.length },
    { id: 'playlists', label: 'Playlists', count: allPlaylists.length },
    { id: 'albums', label: 'Albums', count: savedAlbums.length },
    { id: 'artists', label: 'Artists', count: followedArtists.length }
  ];

  const playCollection = (songs: Song[], shuffleMode = false) => {
    if (songs.length === 0) return;
    if (shuffleMode) {
      toggleShuffle(true);
      playTrack(songs[Math.floor(Math.random() * songs.length)], songs);
    } else {
      playTrack(songs[0], songs);
    }
  };

  const handleCreatePlaylist = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newPlaylistTitle.trim()) return;
    const playlist = createPlaylist(newPlaylistTitle.trim());
    setNewPlaylistTitle('');
    setIsCreatingPlaylist(false);
    onNavigate('playlist', playlist.id);
  };

  const saveRename = (id: string) => {
    if (editingPlaylistName.trim()) renamePlaylist(id, editingPlaylistName.trim());
    setEditingPlaylistId(null);
  };

  const sharePlaylist = (playlist: Playlist) =>
    openShareModal({
      type: 'playlist',
      id: playlist.id,
      title: playlist.name,
      subtitle: `${playlist.creator} · ${playlist.trackIds.length} tracks`,
      artwork: playlist.artwork,
      url: window.location.href
    });

  const showLiked = activeTab === 'all' || activeTab === 'liked';
  const showDownloads = activeTab === 'all' || activeTab === 'downloads';
  const showPlaylists = activeTab === 'all' || activeTab === 'playlists';
  const showAlbums = activeTab === 'all' || activeTab === 'albums';
  const showArtists = activeTab === 'all' || activeTab === 'artists';

  return (
    <div className="space-y-10 animate-fade-in">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Your Library</p>
          <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
            Personal Music Vault
          </h1>
          <p className="mt-2 text-sm text-muted">
            {likedSongs.length} liked · {followedArtists.length} followed artists · {allPlaylists.length} playlists ·{' '}
            {downloadedSongs.length} offline {downloadedSongs.length > 0 && `(${storageUsage})`}
          </p>
        </div>

        <Button size="sm" onClick={() => setIsCreatingPlaylist(true)}>
          <Plus size={15} />
          New playlist
        </Button>
      </header>

      <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto border-b border-line px-1 pb-3">
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
              activeTab === tab.id
                ? 'bg-ink text-canvas shadow-xs'
                : 'text-muted hover:bg-surface-2 hover:text-ink'
            )}
          >
            {tab.label}
            {tab.count > 0 && <span className="ml-1.5 tabular-nums opacity-65">{tab.count}</span>}
          </button>
        ))}
      </div>

      {isCreatingPlaylist && (
        <form
          onSubmit={handleCreatePlaylist}
          className="max-w-md space-y-3 rounded-xl border border-line bg-surface p-4 animate-fade-in"
        >
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-faint">
            New playlist
            <input
              type="text"
              value={newPlaylistTitle}
              onChange={event => setNewPlaylistTitle(event.target.value)}
              placeholder="Name your playlist"
              autoFocus
              className="mt-2 h-10 w-full rounded-lg border border-line bg-canvas px-3 text-sm font-normal normal-case tracking-normal text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </label>
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsCreatingPlaylist(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!newPlaylistTitle.trim()}>
              Create
            </Button>
          </div>
        </form>
      )}

      {/* Liked Songs */}
      {showLiked && (
        <section className="space-y-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent shadow-xs">
                <Heart size={24} fill="currentColor" />
              </span>
              <div>
                <h2 className="text-serif text-[24px] leading-tight text-ink">Liked songs</h2>
                <p className="mt-0.5 text-sm text-muted">
                  {likedSongs.length} {likedSongs.length === 1 ? 'track' : 'tracks'} in rotation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                disabled={likedSongs.length === 0}
                onClick={() => playCollection(likedSongs)}
              >
                <Play size={14} fill="currentColor" />
                Play
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={likedSongs.length === 0}
                onClick={() => playCollection(likedSongs, true)}
              >
                <Shuffle size={14} />
                Shuffle
              </Button>
            </div>
          </div>

          {likedSongs.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No liked songs yet"
              description="Tap the heart on any track and it will show up here."
              action={
                <Button variant="secondary" size="sm" onClick={() => onNavigate('discover')}>
                  Find something to like
                </Button>
              }
            />
          ) : (
            <div className="rounded-xl border border-line bg-surface p-2">
              {likedSongs.map((song, index) => (
                <TrackRow
                  key={song.id}
                  song={song}
                  index={index}
                  playlistContext={likedSongs}
                  onNavigate={onNavigate}
                  onAddToPlaylistClick={onOpenAddToPlaylist}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Downloads */}
      {showDownloads && (
        <section className="space-y-4">
          <SectionHeader
            title="Downloads"
            subtitle="Available without a connection"
            actionLabel={confirmClearDownloads ? 'Cancel' : undefined}
            onAction={confirmClearDownloads ? () => setConfirmClearDownloads(false) : undefined}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              disabled={downloadedSongs.length === 0}
              onClick={() => playCollection(downloadedSongs)}
            >
              <Play size={14} fill="currentColor" />
              Play offline
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={downloadedSongs.length === 0}
              onClick={() => playCollection(downloadedSongs, true)}
            >
              <Shuffle size={14} />
              Shuffle
            </Button>

            {downloadedSongs.length > 0 && (
              <Button
                variant={confirmClearDownloads ? 'danger' : 'ghost'}
                size="sm"
                onClick={() => {
                  if (confirmClearDownloads) {
                    clearAllDownloads();
                    setConfirmClearDownloads(false);
                  } else {
                    setConfirmClearDownloads(true);
                  }
                }}
              >
                <Trash2 size={14} />
                {confirmClearDownloads ? 'Confirm clear' : 'Clear downloads'}
              </Button>
            )}
          </div>

          {downloadedSongs.length === 0 ? (
            <EmptyState
              icon={ArrowDownToLine}
              title="Nothing downloaded"
              description="Use the track menu or album download button to save music for offline listening."
            />
          ) : (
            <div className="rounded-xl border border-line bg-surface p-2">
              {downloadedSongs.map((song, index) => (
                <TrackRow
                  key={song.id}
                  song={song}
                  index={index}
                  playlistContext={downloadedSongs}
                  onNavigate={onNavigate}
                  onAddToPlaylistClick={onOpenAddToPlaylist}
                />
              ))}
            </div>
          )}

          {downloadedAlbums.length > 0 && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {downloadedAlbums.map(album => (
                <MediaCard
                  key={album.id}
                  title={album.title}
                  subtitle={album.artistName}
                  artwork={album.artwork}
                  onOpen={() => onNavigate('album', album.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Playlists */}
      {showPlaylists && (
        <section className="space-y-4">
          <SectionHeader
            title="Playlists"
            subtitle={`${userPlaylists.length} created by you · ${allPlaylists.length} in total`}
          />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {allPlaylists.map(playlist => {
              const tracks = SONGS.filter(song => playlist.trackIds.includes(song.id));
              const isEditing = editingPlaylistId === playlist.id;

              return (
                <div
                  key={playlist.id}
                  className="group relative flex flex-col rounded-xl p-2.5 transition-colors hover:bg-surface-2"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-2">
                    <img
                      src={playlist.artwork}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <button
                      type="button"
                      onClick={() => onNavigate('playlist', playlist.id)}
                      aria-label={`Open ${playlist.name}`}
                      className="absolute inset-0 rounded-[inherit]"
                    />
                    {tracks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => playTrack(tracks[0], tracks)}
                        aria-label={`Play ${playlist.name}`}
                        className="absolute bottom-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas shadow-floating transition-all hover:scale-105 active:scale-95 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
                      >
                        <Play size={16} fill="currentColor" className="ml-0.5" />
                      </button>
                    )}
                  </div>

                  <div className="relative z-10 mt-3 flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editingPlaylistName}
                            onChange={event => setEditingPlaylistName(event.target.value)}
                            onKeyDown={event => {
                              if (event.key === 'Enter') saveRename(playlist.id);
                              if (event.key === 'Escape') setEditingPlaylistId(null);
                            }}
                            autoFocus
                            aria-label="Playlist name"
                            className="h-8 w-full rounded-md border border-line-strong bg-canvas px-2 text-sm text-ink focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => saveRename(playlist.id)}
                            aria-label="Save name"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-accent hover:bg-surface-3"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPlaylistId(null)}
                            aria-label="Cancel rename"
                            className="flex h-7 w-7 items-center justify-center rounded-full text-faint hover:bg-surface-3"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('playlist', playlist.id)}
                          className="block w-full truncate text-left text-sm font-semibold text-ink"
                        >
                          {playlist.name}
                        </button>
                      )}
                      <p className="mt-0.5 truncate text-xs text-faint">
                        {playlist.isUserCreated ? 'Your playlist' : playlist.creator} ·{' '}
                        {playlist.trackIds.length} tracks
                      </p>
                    </div>

                    <Menu
                      align="end"
                      items={
                        playlist.isUserCreated
                          ? [
                            {
                              label: 'Rename',
                              icon: Edit3,
                              onSelect: () => {
                                setEditingPlaylistId(playlist.id);
                                setEditingPlaylistName(playlist.name);
                              }
                            },
                            {
                              label: 'Delete playlist',
                              icon: Trash2,
                              danger: true,
                              onSelect: () => deletePlaylist(playlist.id)
                            }
                          ]
                          : [{ label: 'Share playlist', icon: ListMusic, onSelect: () => sharePlaylist(playlist) }]
                      }
                      trigger={
                        <button
                          type="button"
                          aria-label={`Options for ${playlist.name}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-ink"
                        >
                          <MoreHorizontal size={16} aria-hidden="true" />
                        </button>
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Saved Albums */}
      {showAlbums && savedAlbums.length > 0 && (
        <section className="space-y-4">
          <SectionHeader title="Saved albums" subtitle={`${savedAlbums.length} in your library`} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {savedAlbums.map(album => {
              const tracks = SONGS.filter(song => song.albumId === album.id);
              return (
                <MediaCard
                  key={album.id}
                  title={album.title}
                  subtitle={album.artistName}
                  artwork={album.artwork}
                  meta={String(album.year)}
                  onOpen={() => onNavigate('album', album.id)}
                  onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Followed Artists Tab / Section */}
      {showArtists && (
        <div className="space-y-8">
          {followedArtists.length > 0 ? (
            <section className="space-y-4">
              <SectionHeader
                title="Following"
                subtitle={`${followedArtists.length} creator${followedArtists.length === 1 ? '' : 's'} in your network`}
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
                {followedArtists.map(artist => (
                  <ArtistCard
                    key={artist.id}
                    artist={artist}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            </section>
          ) : (
            activeTab === 'artists' && (
              <EmptyState
                icon={Users}
                title="No followed artists yet"
                description="Follow artists to stay updated with their new releases and customize your daily mixes."
              />
            )
          )}

          {/* Suggested Artists to Follow */}
          {unFollowedArtists.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-line/60">
              <SectionHeader
                title="Artists you might like"
                subtitle="Follow more icons to shape your personalized recommendations"
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
                {unFollowedArtists.map(artist => (
                  <ArtistCard
                    key={artist.id}
                    artist={artist}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {activeTab === 'all' &&
        likedSongs.length === 0 &&
        downloadedSongs.length === 0 &&
        savedAlbums.length === 0 &&
        followedArtists.length === 0 &&
        userPlaylists.length === 0 && (
          <EmptyState
            icon={ListMusic}
            title="Your library is empty"
            description="Like songs, save albums and follow artists to build your collection."
            action={
              <Button size="sm" onClick={() => onNavigate('discover')}>
                Start exploring
              </Button>
            }
          />
        )}
    </div>
  );
};
