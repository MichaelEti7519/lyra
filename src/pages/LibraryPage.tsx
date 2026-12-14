import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpDown,
  Check,
  Disc3,
  Download,
  Edit3,
  Heart,
  LibraryBig,
  ListMusic,
  Loader2,
  MoreHorizontal,
  Play,
  Plus,
  Shuffle,
  Trash2,
  Users,
  X
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ActiveView, Album, Artist, Playlist, Song } from '../types';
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
import { audioCacheService } from '../services/audioCache';
import { cn } from '../utils/cn';

export type LibraryTab = 'all' | 'liked' | 'downloads' | 'playlists' | 'albums' | 'artists';

type SortMode = 'recent' | 'title' | 'artist';

interface LibraryPageProps {
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  showOnlyLiked?: boolean;
  initialTab?: LibraryTab;
}

interface CollectionCardProps {
  title: string;
  detail: string;
  artworks: string[];
  icon: LucideIcon;
  onOpen: () => void;
  onPlay: () => void;
  disabled?: boolean;
}

const CollectionCard: React.FC<CollectionCardProps> = ({
  title,
  detail,
  artworks,
  icon: Icon,
  onOpen,
  onPlay,
  disabled = false
}) => (
  <article className="group relative min-w-0 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-line-strong hover:bg-surface-2">
    <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
      {artworks.length > 1 ? (
        <div className="grid h-full grid-cols-2 grid-rows-2">
          {artworks.slice(0, 4).map((artwork, index) => (
            <img
              key={`${artwork}-${index}`}
              src={artwork}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ))}
        </div>
      ) : artworks[0] ? (
        <img src={artworks[0]} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center bg-accent/10 text-accent">
          <Icon size={34} strokeWidth={1.6} aria-hidden="true" />
        </div>
      )}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${title}`}
        className="absolute inset-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <button
        type="button"
        onClick={onPlay}
        disabled={disabled}
        aria-label={`Play ${title}`}
        className="absolute bottom-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas shadow-floating transition-colors hover:bg-accent hover:text-accent-contrast active:scale-95 disabled:hidden sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
      >
        <Play size={16} fill="currentColor" className="ml-0.5" />
      </button>
    </div>
    <button
      type="button"
      onClick={onOpen}
      className="mt-3 block w-full min-w-0 text-left focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="block truncate text-sm font-semibold text-ink">{title}</span>
      <span className="mt-0.5 block truncate text-xs text-muted">{detail}</span>
    </button>
  </article>
);

function uniqueTracks(tracks: Song[]): Song[] {
  return [...new Map(tracks.map(track => [track.id, track])).values()];
}

function sortSongs(tracks: Song[], mode: SortMode, history: Song[]): Song[] {
  if (mode === 'recent') {
    const recentPositions = new Map(history.map((track, index) => [track.id, index]));
    const originalPositions = new Map(tracks.map((track, index) => [track.id, index]));
    return [...tracks].sort((a, b) =>
      (recentPositions.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
        (recentPositions.get(b.id) ?? Number.MAX_SAFE_INTEGER) ||
      (originalPositions.get(a.id) ?? 0) - (originalPositions.get(b.id) ?? 0)
    );
  }

  return [...tracks].sort((a, b) =>
    mode === 'title'
      ? a.title.localeCompare(b.title)
      : a.artistName.localeCompare(b.artistName) || a.title.localeCompare(b.title)
  );
}

function sortItems<T>(
  items: T[],
  mode: SortMode,
  getTitle: (item: T) => string,
  getArtist: (item: T) => string
): T[] {
  if (mode === 'recent') return items;
  return [...items].sort((a, b) =>
    mode === 'title'
      ? getTitle(a).localeCompare(getTitle(b))
      : getArtist(a).localeCompare(getArtist(b)) || getTitle(a).localeCompare(getTitle(b))
  );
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
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [editingPlaylistId, setEditingPlaylistId] = useState<string | null>(null);
  const [editingPlaylistName, setEditingPlaylistName] = useState('');
  const [confirmClearDownloads, setConfirmClearDownloads] = useState(false);
  const [cachedSongIds, setCachedSongIds] = useState<string[]>([]);
  const [isCheckingDownloads, setIsCheckingDownloads] = useState(true);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (showOnlyLiked) setActiveTab('liked');
  }, [showOnlyLiked]);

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
    downloadsVerified,
    isSongDownloading,
    storageUsage,
    clearAllDownloads,
    openShareModal
  } = useLibrary();
  const { playTrack, toggleShuffle, history } = usePlayer();

  useEffect(() => {
    if (!downloadsVerified) {
      setCachedSongIds([]);
      setIsCheckingDownloads(true);
      return;
    }

    let active = true;
    setIsCheckingDownloads(true);

    const verifyCachedTracks = async () => {
      const results = await Promise.all(
        downloadedSongIds.map(async id => ({
          id,
          isCached: !isSongDownloading(id) && await audioCacheService.isTrackCached(id)
        }))
      );
      if (!active) return;
      setCachedSongIds(results.filter(result => result.isCached).map(result => result.id));
      setIsCheckingDownloads(false);
    };

    void verifyCachedTracks();
    return () => {
      active = false;
    };
  }, [downloadedSongIds, downloadsVerified, isSongDownloading]);

  const likedSongs = useMemo(
    () => SONGS.filter(song => likedSongIds.includes(song.id)),
    [likedSongIds]
  );
  const savedAlbums = useMemo(
    () => ALBUMS.filter(album => savedAlbumIds.includes(album.id)),
    [savedAlbumIds]
  );
  const followedArtists = useMemo(
    () => ARTISTS.filter(artist => followedArtistIds.includes(artist.id)),
    [followedArtistIds]
  );
  const unFollowedArtists = useMemo(
    () => ARTISTS.filter(artist => !followedArtistIds.includes(artist.id)),
    [followedArtistIds]
  );
  const cachedSongSet = useMemo(() => new Set(cachedSongIds), [cachedSongIds]);
  const downloadedSongs = useMemo(
    () => SONGS.filter(song => cachedSongSet.has(song.id)),
    [cachedSongSet]
  );
  const downloadedAlbums = useMemo(
    () => ALBUMS.filter(album =>
      album.trackIds.length > 0 && album.trackIds.every(id => cachedSongSet.has(id))
    ),
    [cachedSongSet]
  );
  const recentTracks = useMemo(
    () => uniqueTracks(history.filter(track => track.type !== 'podcast')).slice(0, 10),
    [history]
  );
  const sortedLikedSongs = useMemo(
    () => sortSongs(likedSongs, sortMode, history),
    [likedSongs, sortMode, history]
  );
  const sortedDownloadedSongs = useMemo(
    () => sortSongs(downloadedSongs, sortMode, history),
    [downloadedSongs, sortMode, history]
  );
  const sortedPlaylists = useMemo(
    () => sortItems(allPlaylists, sortMode, playlist => playlist.name, playlist => playlist.creator),
    [allPlaylists, sortMode]
  );
  const sortedAlbums = useMemo(
    () => sortItems(savedAlbums, sortMode, album => album.title, album => album.artistName),
    [savedAlbums, sortMode]
  );
  const sortedArtists = useMemo(
    () => sortItems(followedArtists, sortMode, artist => artist.name, artist => artist.name),
    [followedArtists, sortMode]
  );
  const sortedRecentTracks = useMemo(
    () => sortSongs(recentTracks, sortMode, history),
    [recentTracks, sortMode, history]
  );
  const downloadingSongs = SONGS.filter(song => isSongDownloading(song.id));

  const tabs: Array<{ id: LibraryTab; label: string }> = [
    { id: 'all', label: 'Your Library' },
    { id: 'playlists', label: 'Playlists' },
    { id: 'albums', label: 'Albums' },
    { id: 'artists', label: 'Artists' },
    { id: 'liked', label: 'Liked Songs' },
    { id: 'downloads', label: 'Downloads' }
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

  const playlistTracks = (playlist: Playlist) =>
    SONGS.filter(song => playlist.trackIds.includes(song.id));
  const albumTracks = (album: Album) =>
    SONGS.filter(song => album.trackIds.includes(song.id));
  const artistTracks = (artist: Artist) =>
    SONGS.filter(song => artist.popularTrackIds.includes(song.id));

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

  const sharePlaylist = (playlist: Playlist) => {
    const tracks = playlistTracks(playlist);
    openShareModal({
      type: 'playlist',
      id: playlist.id,
      title: playlist.name,
      subtitle: `${playlist.creator} · ${tracks.length} tracks`,
      artwork: playlist.artwork,
      url: window.location.href
    });
  };

  const collectionCards: CollectionCardProps[] = [
    {
      title: 'Liked Songs',
      detail: `${likedSongs.length} ${likedSongs.length === 1 ? 'track' : 'tracks'}`,
      artworks: likedSongs.slice(0, 4).map(song => song.artwork),
      icon: Heart,
      onOpen: () => setActiveTab('liked'),
      onPlay: () => playCollection(likedSongs),
      disabled: likedSongs.length === 0
    },
    {
      title: 'Playlists',
      detail: `${allPlaylists.length} ${allPlaylists.length === 1 ? 'playlist' : 'playlists'}`,
      artworks: allPlaylists.slice(0, 4).map(playlist => playlist.artwork),
      icon: ListMusic,
      onOpen: () => setActiveTab('playlists'),
      onPlay: () => playCollection(uniqueTracks(allPlaylists.flatMap(playlistTracks))),
      disabled: allPlaylists.length === 0
    },
    {
      title: 'Saved Albums',
      detail: `${savedAlbums.length} ${savedAlbums.length === 1 ? 'album' : 'albums'}`,
      artworks: savedAlbums.slice(0, 4).map(album => album.artwork),
      icon: Disc3,
      onOpen: () => setActiveTab('albums'),
      onPlay: () => playCollection(uniqueTracks(savedAlbums.flatMap(albumTracks))),
      disabled: savedAlbums.length === 0
    },
    {
      title: 'Followed Artists',
      detail: `${followedArtists.length} ${followedArtists.length === 1 ? 'artist' : 'artists'}`,
      artworks: followedArtists.slice(0, 4).map(artist => artist.image),
      icon: Users,
      onOpen: () => setActiveTab('artists'),
      onPlay: () => playCollection(uniqueTracks(followedArtists.flatMap(artistTracks))),
      disabled: followedArtists.length === 0
    },
    {
      title: 'Downloads',
      detail: isCheckingDownloads
        ? 'Checking offline audio'
        : `${downloadedSongs.length} available offline`,
      artworks: downloadedSongs.slice(0, 4).map(song => song.artwork),
      icon: Download,
      onOpen: () => setActiveTab('downloads'),
      onPlay: () => playCollection(downloadedSongs),
      disabled: downloadedSongs.length === 0
    }
  ];

  const renderTrackRows = (tracks: Song[]) => (
    <div className="rounded-2xl border border-line bg-surface p-2 sm:p-3">
      {tracks.map((song, index) => (
        <TrackRow
          key={song.id}
          song={song}
          index={index}
          playlistContext={tracks}
          onNavigate={onNavigate}
          onAddToPlaylistClick={onOpenAddToPlaylist}
          downloadedOverride={cachedSongSet.has(song.id)}
        />
      ))}
    </div>
  );

  const renderPlaylistCards = (playlists: Playlist[]) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {playlists.map(playlist => {
        const tracks = playlistTracks(playlist);
        const isEditing = editingPlaylistId === playlist.id;
        const menuItems = playlist.isUserCreated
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
          : [{ label: 'Share playlist', icon: ListMusic, onSelect: () => sharePlaylist(playlist) }];

        return (
          <article
            key={playlist.id}
            className="group min-w-0 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-line-strong hover:bg-surface-2"
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
              <img
                src={playlist.artwork}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <button
                type="button"
                onClick={() => onNavigate('playlist', playlist.id)}
                aria-label={`Open ${playlist.name}`}
                className="absolute inset-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              />
              {tracks.length > 0 && (
                <button
                  type="button"
                  onClick={() => playCollection(tracks)}
                  aria-label={`Play ${playlist.name}`}
                  className="absolute bottom-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas shadow-floating transition-colors hover:bg-accent hover:text-accent-contrast active:scale-95 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
                >
                  <Play size={16} fill="currentColor" className="ml-0.5" />
                </button>
              )}
            </div>
            <div className="mt-3 flex min-w-0 items-start gap-1">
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
                      className="h-8 w-full rounded-md border border-line-strong bg-canvas px-2 text-sm text-ink focus:outline-none focus-visible:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => saveRename(playlist.id)}
                      aria-label="Save name"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-accent hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPlaylistId(null)}
                      aria-label="Cancel rename"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-faint hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('playlist', playlist.id)}
                    className="block w-full truncate text-left text-sm font-semibold text-ink focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {playlist.name}
                  </button>
                )}
                <p className="mt-1 truncate text-xs text-muted">
                  {playlist.creator} · {tracks.length} {tracks.length === 1 ? 'track' : 'tracks'}
                </p>
              </div>
              <Menu
                align="end"
                items={menuItems}
                trigger={
                  <button
                    type="button"
                    aria-label={`Options for ${playlist.name}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <MoreHorizontal size={16} aria-hidden="true" />
                  </button>
                }
              />
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-8 pb-6">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Your collection</p>
          <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
            Your Library
          </h1>
          <p className="mt-2 text-sm text-muted">
            A home for the music, artists and playlists you keep close.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-3 text-xs text-muted focus-within:border-accent">
            <ArrowUpDown size={14} aria-hidden="true" />
            <span className="sr-only">Sort library</span>
            <select
              value={sortMode}
              onChange={event => setSortMode(event.target.value as SortMode)}
              aria-label="Sort library"
              className="max-w-[150px] bg-transparent text-xs font-medium text-ink outline-none"
            >
              <option value="recent">Recently played</option>
              <option value="title">Title (A–Z)</option>
              <option value="artist">Artist (A–Z)</option>
            </select>
          </label>
          <Button size="sm" onClick={() => setIsCreatingPlaylist(true)}>
            <Plus size={15} />
            New playlist
          </Button>
        </div>
      </header>

      <nav
        aria-label="Library categories"
        className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto border-b border-line px-1 pb-3"
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              activeTab === tab.id
                ? 'bg-accent text-accent-contrast'
                : 'text-muted hover:bg-surface-2 hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {isCreatingPlaylist && (
        <form
          onSubmit={handleCreatePlaylist}
          className="max-w-md space-y-3 rounded-2xl border border-line bg-surface p-4"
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
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreatingPlaylist(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!newPlaylistTitle.trim()}>
              Create playlist
            </Button>
          </div>
        </form>
      )}

      {activeTab === 'all' && (
        <>
          <section aria-label="Your collections" className="space-y-4">
            <SectionHeader
              title="Your collections"
              subtitle="Jump back into what you have saved."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {collectionCards.map(card => (
                <CollectionCard key={card.title} {...card} />
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <SectionHeader
              title="Recently played"
              subtitle="Your latest listening, ready when you are."
            />
            {sortedRecentTracks.length > 0 ? (
              renderTrackRows(sortedRecentTracks.slice(0, 6))
            ) : (
              <EmptyState
                icon={LibraryBig}
                title="Your listening history is quiet"
                description="Play something and it will appear here."
                action={
                  <Button size="sm" variant="secondary" onClick={() => onNavigate('discover')}>
                    Explore music
                  </Button>
                }
              />
            )}
          </section>
        </>
      )}

      {activeTab === 'liked' && (
        <section className="space-y-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Heart size={24} fill="currentColor" />
              </span>
              <div className="min-w-0">
                <h2 className="text-serif text-2xl leading-tight text-ink">Liked Songs</h2>
                <p className="mt-1 text-sm text-muted">
                  {likedSongs.length} {likedSongs.length === 1 ? 'track' : 'tracks'} saved by you
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                size="sm"
                disabled={likedSongs.length === 0}
                onClick={() => playCollection(sortedLikedSongs)}
              >
                <Play size={14} fill="currentColor" />
                Play
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={likedSongs.length === 0}
                onClick={() => playCollection(sortedLikedSongs, true)}
              >
                <Shuffle size={14} />
                Shuffle
              </Button>
            </div>
          </div>
          {sortedLikedSongs.length > 0 ? (
            renderTrackRows(sortedLikedSongs)
          ) : (
            <EmptyState
              icon={Heart}
              title="No liked songs yet"
              description="Use the heart on any track to keep it here."
              action={
                <Button variant="secondary" size="sm" onClick={() => onNavigate('discover')}>
                  Find something to like
                </Button>
              }
            />
          )}
        </section>
      )}

      {activeTab === 'downloads' && (
        <section className="space-y-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <ArrowDownToLine size={24} />
              </span>
              <div className="min-w-0">
                <h2 className="text-serif text-2xl leading-tight text-ink">Downloads</h2>
                <p className="mt-1 text-sm text-muted">
                  {isCheckingDownloads
                    ? 'Checking audio stored on this device…'
                    : `${downloadedSongs.length} ${downloadedSongs.length === 1 ? 'track' : 'tracks'} available offline${downloadedSongs.length ? ` · ${storageUsage} used` : ''}`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                disabled={downloadedSongs.length === 0}
                onClick={() => playCollection(sortedDownloadedSongs)}
              >
                <Play size={14} fill="currentColor" />
                Play offline
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={downloadedSongs.length === 0}
                onClick={() => playCollection(sortedDownloadedSongs, true)}
              >
                <Shuffle size={14} />
                Shuffle
              </Button>
              {downloadedSongs.length > 0 && (
                <Button
                  variant={confirmClearDownloads ? 'danger' : 'ghost'}
                  size="sm"
                  onClick={async () => {
                    if (confirmClearDownloads) {
                      await clearAllDownloads();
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
          </div>

          {confirmClearDownloads && (
            <p role="status" className="text-sm text-muted">
              This removes downloaded audio from this device. Choose Confirm clear to continue.
            </p>
          )}

          {isCheckingDownloads ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-4 py-10 text-sm text-muted">
              <Loader2 size={16} className="animate-spin text-accent" />
              Verifying offline audio
            </div>
          ) : downloadedSongs.length > 0 ? (
            renderTrackRows(sortedDownloadedSongs)
          ) : (
            <EmptyState
              icon={ArrowDownToLine}
              title="Nothing available offline"
              description="Tracks appear here after their audio has been saved to this device."
            />
          )}

          {downloadingSongs.length > 0 && (
            <section className="space-y-3">
              <SectionHeader title="Downloading" subtitle="Audio is being saved to this device." />
              {renderTrackRows(downloadingSongs)}
            </section>
          )}

          {downloadedAlbums.length > 0 && (
            <section className="space-y-3">
              <SectionHeader title="Albums available offline" />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                {downloadedAlbums.map(album => {
                  const tracks = albumTracks(album);
                  return (
                    <MediaCard
                      key={album.id}
                      title={album.title}
                      subtitle={album.artistName}
                      artwork={album.artwork}
                      meta={`${tracks.length} cached tracks`}
                      onOpen={() => onNavigate('album', album.id)}
                      onPlay={() => playCollection(tracks)}
                    />
                  );
                })}
              </div>
            </section>
          )}
        </section>
      )}

      {activeTab === 'playlists' && (
        <section className="space-y-4">
          <SectionHeader
            title="Playlists"
            subtitle={`${userPlaylists.length} created by you · ${allPlaylists.length} in your collection`}
          />
          {sortedPlaylists.length > 0 ? (
            renderPlaylistCards(sortedPlaylists)
          ) : (
            <EmptyState
              icon={ListMusic}
              title="No playlists yet"
              description="Create a playlist and start collecting tracks."
              action={
                <Button size="sm" onClick={() => setIsCreatingPlaylist(true)}>
                  <Plus size={14} />
                  Create playlist
                </Button>
              }
            />
          )}
        </section>
      )}

      {activeTab === 'albums' && (
        <section className="space-y-4">
          <SectionHeader title="Saved albums" subtitle={`${savedAlbums.length} saved to your library`} />
          {sortedAlbums.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
              {sortedAlbums.map(album => {
                const tracks = albumTracks(album);
                return (
                  <MediaCard
                    key={album.id}
                    title={album.title}
                    subtitle={album.artistName}
                    artwork={album.artwork}
                    meta={String(album.year)}
                    onOpen={() => onNavigate('album', album.id)}
                    onPlay={() => playCollection(tracks)}
                  />
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Disc3}
              title="No saved albums yet"
              description="Save an album to keep it in your collection."
            />
          )}
        </section>
      )}

      {activeTab === 'artists' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <SectionHeader
              title="Followed artists"
              subtitle={`${followedArtists.length} ${followedArtists.length === 1 ? 'artist' : 'artists'} in your collection`}
            />
            {sortedArtists.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {sortedArtists.map(artist => (
                  <ArtistCard key={artist.id} artist={artist} onNavigate={onNavigate} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="No followed artists yet"
                description="Follow artists to keep their music close and shape your recommendations."
              />
            )}
          </section>
          {unFollowedArtists.length > 0 && (
            <section className="space-y-4 border-t border-line pt-6">
              <SectionHeader
                title="Artists to explore"
                subtitle="Follow more artists to shape your collection."
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {sortItems(unFollowedArtists, sortMode, artist => artist.name, artist => artist.name)
                  .map(artist => (
                    <ArtistCard key={artist.id} artist={artist} onNavigate={onNavigate} />
                  ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
