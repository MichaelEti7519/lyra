import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Clock,
  Filter,
  Heart,
  Music2,
  Play,
  Search as SearchIcon,
  X
} from 'lucide-react';
import { ActiveView, Album, Artist, Playlist, Song } from '../types';
import { SONGS, ALBUMS, ARTISTS, PLAYLISTS, GENRES } from '../data/musicData';
import { TrackRow } from '../components/common/TrackRow';
import { MediaCard } from '../components/ui/MediaCard';
import { ArtistCard } from '../components/common/ArtistCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { formatDuration } from '../utils/formatters';
import { cn } from '../utils/cn';

interface SearchPageProps {
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  initialQuery?: string;
}

type CategoryFilter = 'all' | 'tracks' | 'artists' | 'albums' | 'playlists' | 'podcasts';
type SortMode = 'relevance' | 'title' | 'duration';

type FeaturedResult =
  | { kind: 'artist'; item: Artist }
  | { kind: 'track'; item: Song }
  | { kind: 'podcast'; item: Song }
  | { kind: 'album'; item: Album }
  | { kind: 'playlist'; item: Playlist };

interface SearchResults {
  songs: Song[];
  artists: Artist[];
  albums: Album[];
  playlists: Playlist[];
  podcasts: Song[];
  featuredResult: FeaturedResult | null;
  hasResults: boolean;
}

const STORAGE_RECENT_SEARCHES = 'lyra_recent_searches';

const genreMatches: Record<string, (song: Song) => boolean> = {
  afrobeats: song => /afro|amapiano/i.test(song.genre),
  'hip-hop': song => /hip.?hop/i.test(song.genre),
  pop: song => /pop|indie|synthwave|rock/i.test(song.genre),
  rnb: song => /r&b|soul/i.test(song.genre),
  'lo-fi': song => /lo-fi/i.test(song.genre),
  classical: song => /classical|piano/i.test(song.genre),
  podcasts: song => song.type === 'podcast'
};

const getGenreArtwork = (genreId: string): string | undefined => {
  const matches = genreMatches[genreId];
  if (genreId === 'podcasts') {
    return ARTISTS.find(artist => artist.image)?.image;
  }

  const matchingSong = matches
    ? SONGS.find(song => song.type !== 'podcast' && matches(song))
    : undefined;
  const matchingAlbum = matchingSong
    ? ALBUMS.find(album => album.id === matchingSong.albumId)
    : undefined;

  return matchingAlbum?.artwork ?? ARTISTS[0]?.image;
};

function sortByName<T>(items: T[], getName: (item: T) => string, sortMode: SortMode): T[] {
  return sortMode === 'title'
    ? [...items].sort((a, b) => getName(a).localeCompare(getName(b)))
    : items;
}

export const SearchPage: React.FC<SearchPageProps> = ({
  onNavigate,
  onOpenAddToPlaylist,
  initialQuery = ''
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('relevance');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECENT_SEARCHES);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const {
    userPlaylists,
    isArtistFollowed,
    toggleFollowArtist,
    getPersonalizedRecommendations
  } = useLibrary();
  const { playTrack } = usePlayer();
  const recommendations = getPersonalizedRecommendations();

  const allPlaylists = useMemo(() => [...PLAYLISTS, ...userPlaylists], [userPlaylists]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(entry => entry.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 8);
      localStorage.setItem(STORAGE_RECENT_SEARCHES, JSON.stringify(updated));
      return updated;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem(STORAGE_RECENT_SEARCHES);
  };

  const results = useMemo<SearchResults>(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return {
        songs: [],
        artists: [],
        albums: [],
        playlists: [],
        podcasts: [],
        featuredResult: null,
        hasResults: false
      };
    }

    const songs = SONGS.filter(
      song =>
        song.type !== 'podcast' &&
        (song.title.toLowerCase().includes(normalizedQuery) ||
          song.artistName.toLowerCase().includes(normalizedQuery) ||
          song.genre.toLowerCase().includes(normalizedQuery) ||
          song.albumTitle.toLowerCase().includes(normalizedQuery))
    );
    const artists = ARTISTS.filter(
      artist =>
        artist.name.toLowerCase().includes(normalizedQuery) ||
        artist.genres.some(genre => genre.toLowerCase().includes(normalizedQuery))
    );
    const albums = ALBUMS.filter(
      album =>
        album.title.toLowerCase().includes(normalizedQuery) ||
        album.artistName.toLowerCase().includes(normalizedQuery) ||
        album.genre.toLowerCase().includes(normalizedQuery)
    );
    const playlists = allPlaylists.filter(
      playlist =>
        playlist.name.toLowerCase().includes(normalizedQuery) ||
        playlist.description.toLowerCase().includes(normalizedQuery)
    );
    const podcasts = SONGS.filter(
      song =>
        song.type === 'podcast' &&
        (song.title.toLowerCase().includes(normalizedQuery) ||
          song.artistName.toLowerCase().includes(normalizedQuery) ||
          song.genre.toLowerCase().includes(normalizedQuery))
    );

    const exactArtist = artists.find(
      artist => artist.name.toLowerCase() === normalizedQuery
    );
    const exactAlbum = albums.find(album => album.title.toLowerCase() === normalizedQuery);
    const exactTrack = songs.find(song => song.title.toLowerCase() === normalizedQuery);
    const exactPodcast = podcasts.find(song => song.title.toLowerCase() === normalizedQuery);
    const exactPlaylist = playlists.find(
      playlist => playlist.name.toLowerCase() === normalizedQuery
    );

    const featuredResult: FeaturedResult | null = exactArtist
      ? { kind: 'artist', item: exactArtist }
      : exactAlbum
        ? { kind: 'album', item: exactAlbum }
        : exactTrack
          ? { kind: 'track', item: exactTrack }
          : exactPodcast
            ? { kind: 'podcast', item: exactPodcast }
            : exactPlaylist
              ? { kind: 'playlist', item: exactPlaylist }
              : artists[0]
                ? { kind: 'artist', item: artists[0] }
                : songs[0]
                  ? { kind: 'track', item: songs[0] }
                  : albums[0]
                    ? { kind: 'album', item: albums[0] }
                    : playlists[0]
                      ? { kind: 'playlist', item: playlists[0] }
                      : podcasts[0]
                        ? { kind: 'podcast', item: podcasts[0] }
                        : null;

    return {
      songs,
      artists,
      albums,
      playlists,
      podcasts,
      featuredResult,
      hasResults:
        songs.length + artists.length + albums.length + playlists.length + podcasts.length > 0
    };
  }, [query, allPlaylists]);

  const orderedSongs = useMemo(() => {
    const songs = [...results.songs];
    if (sortMode === 'title') {
      songs.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortMode === 'duration') {
      songs.sort((a, b) => a.duration - b.duration);
    }
    return songs;
  }, [results.songs, sortMode]);
  const orderedPodcasts = useMemo(() => {
    const podcasts = [...results.podcasts];
    if (sortMode === 'title') {
      podcasts.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortMode === 'duration') {
      podcasts.sort((a, b) => a.duration - b.duration);
    }
    return podcasts;
  }, [results.podcasts, sortMode]);
  const orderedArtists = sortByName(results.artists, artist => artist.name, sortMode);
  const orderedAlbums = sortByName(results.albums, album => album.title, sortMode);
  const orderedPlaylists = sortByName(results.playlists, playlist => playlist.name, sortMode);

  const filters: Array<{ id: CategoryFilter; label: string; count: number }> = [
    {
      id: 'all',
      label: 'All',
      count:
        results.songs.length +
        results.artists.length +
        results.albums.length +
        results.playlists.length +
        results.podcasts.length
    },
    { id: 'tracks', label: 'Tracks', count: results.songs.length },
    { id: 'artists', label: 'Artists', count: results.artists.length },
    { id: 'albums', label: 'Albums', count: results.albums.length },
    { id: 'playlists', label: 'Playlists', count: results.playlists.length },
    { id: 'podcasts', label: 'Podcasts', count: results.podcasts.length }
  ];

  const currentFilter = filters.find(filter => filter.id === category) ?? filters[0];
  const hasVisibleResults = currentFilter.count > 0;
  const showTracks = category === 'all' || category === 'tracks';
  const showArtists = category === 'all' || category === 'artists';
  const showAlbums = category === 'all' || category === 'albums';
  const showPlaylists = category === 'all' || category === 'playlists';
  const showPodcasts = category === 'all' || category === 'podcasts';
  const suggestedAlbums = recommendations.recommendedAlbums
    .filter(album => !/podcast/i.test(album.genre))
    .slice(0, 4);
  const suggestedArtists = recommendations.recommendedArtists.slice(0, 4);

  const setCategoryFilter = (nextCategory: CategoryFilter) => {
    setCategory(nextCategory);
    if (
      sortMode === 'duration' &&
      nextCategory !== 'all' &&
      nextCategory !== 'tracks' &&
      nextCategory !== 'podcasts'
    ) {
      setSortMode('relevance');
    }
  };

  const resetFilters = () => {
    setCategory('all');
    setSortMode('relevance');
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    if (!nextQuery.trim()) {
      resetFilters();
    }
  };

  const handlePlayArtist = (artistId: string) => {
    const artistTracks = SONGS.filter(
      song => song.artistId === artistId && song.type !== 'podcast'
    );
    if (artistTracks.length > 0) {
      playTrack(artistTracks[0], artistTracks);
    }
  };

  const renderFeaturedResult = (result: FeaturedResult) => {
    let title: string;
    let subtitle: string;
    let meta: string;
    let artwork: string;
    let kindLabel: string;
    let isArtist = false;
    let isFollowed = false;
    let canPlay = false;
    let openResult: () => void;
    let playResult: () => void;
    let toggleFollow: (() => void) | null = null;

    switch (result.kind) {
      case 'artist': {
        const artistTracks = SONGS.filter(
          song => song.artistId === result.item.id && song.type !== 'podcast'
        );
        title = result.item.name;
        subtitle = result.item.genres.join(' · ');
        meta = result.item.verified ? 'Verified artist' : 'Artist';
        artwork = result.item.image;
        kindLabel = 'Artist';
        isArtist = true;
        isFollowed = isArtistFollowed(result.item.id);
        canPlay = artistTracks.length > 0;
        openResult = () => onNavigate('artist', result.item.id);
        playResult = () => {
          if (artistTracks.length > 0) playTrack(artistTracks[0], artistTracks);
        };
        toggleFollow = () => toggleFollowArtist(result.item.id);
        break;
      }
      case 'track':
      case 'podcast': {
        const song = result.item;
        const trackContext = result.kind === 'podcast' ? orderedPodcasts : orderedSongs;
        title = song.title;
        subtitle = `${song.artistName} · ${song.albumTitle}`;
        meta = `${formatDuration(song.duration)} · ${song.genre}`;
        artwork = song.artwork;
        kindLabel = result.kind === 'podcast' ? 'Podcast' : 'Track';
        canPlay = true;
        openResult = () => onNavigate('album', song.albumId);
        playResult = () => playTrack(song, trackContext.length > 0 ? trackContext : [song]);
        break;
      }
      case 'album': {
        const albumTracks = SONGS.filter(song => song.albumId === result.item.id);
        title = result.item.title;
        subtitle = result.item.artistName;
        meta = `${result.item.year} · ${result.item.trackIds.length} tracks`;
        artwork = result.item.artwork;
        kindLabel = 'Album';
        canPlay = albumTracks.length > 0;
        openResult = () => onNavigate('album', result.item.id);
        playResult = () => {
          if (albumTracks.length > 0) playTrack(albumTracks[0], albumTracks);
        };
        break;
      }
      case 'playlist': {
        const playlistTracks = SONGS.filter(song => result.item.trackIds.includes(song.id));
        title = result.item.name;
        subtitle = result.item.creator;
        meta = `${result.item.trackIds.length} tracks`;
        artwork = result.item.artwork;
        kindLabel = 'Playlist';
        canPlay = playlistTracks.length > 0;
        openResult = () => onNavigate('playlist', result.item.id);
        playResult = () => {
          if (playlistTracks.length > 0) playTrack(playlistTracks[0], playlistTracks);
        };
        break;
      }
    }

    return (
      <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-accent">
          Featured result · {kindLabel}
        </p>
        <div className="mt-4 flex min-w-0 items-center gap-4">
          <div
            className={cn(
              'h-20 w-20 shrink-0 overflow-hidden bg-surface-2 sm:h-24 sm:w-24',
              isArtist ? 'rounded-full' : 'rounded-xl'
            )}
          >
            <img src={artwork} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={openResult}
              className="block max-w-full truncate text-left text-lg font-semibold text-ink transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-xl"
            >
              {title}
            </button>
            <p className="mt-1 truncate text-sm text-muted">{subtitle}</p>
            <p className="mt-1 truncate text-xs text-faint">
              {result.kind === 'artist' && result.item.verified && (
                <BadgeCheck size={13} className="mr-1 inline text-accent" aria-hidden="true" />
              )}
              {meta}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <Button size="sm" disabled={!canPlay} onClick={playResult}>
            <Play size={14} fill="currentColor" />
            Play
          </Button>
          <Button variant="secondary" size="sm" onClick={openResult}>
            Open {isArtist ? 'artist' : kindLabel.toLowerCase()}
          </Button>
          {isArtist && toggleFollow && (
            <button
              type="button"
              onClick={toggleFollow}
              aria-pressed={isFollowed}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-accent/10 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {isFollowed ? <Check size={14} /> : <Heart size={14} />}
              {isFollowed ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </article>
    );
  };

  const renderFilterControls = (onDone?: () => void) => (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-faint">
          Content type
        </legend>
        <div className="grid grid-cols-2 gap-1.5">
          {filters.map(filter => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setCategoryFilter(filter.id)}
              aria-pressed={category === filter.id}
              className={cn(
                'flex min-w-0 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                category === filter.id
                  ? 'bg-accent/15 font-semibold text-accent'
                  : 'text-muted hover:bg-surface-2 hover:text-ink'
              )}
            >
              <span className="truncate">{filter.label}</span>
              <span className="shrink-0 tabular-nums text-faint">{filter.count}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-faint">
          Sort by
        </span>
        <select
          value={sortMode}
          onChange={event => setSortMode(event.target.value as SortMode)}
          aria-label="Sort search results"
          className="h-10 w-full rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-1 focus:ring-accent"
        >
          <option value="relevance">Most relevant</option>
          <option value="title">Title (A–Z)</option>
          <option
            value="duration"
            disabled={category !== 'all' && category !== 'tracks' && category !== 'podcasts'}
          >
            Duration
          </option>
        </select>
      </label>

      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <button
          type="button"
          onClick={resetFilters}
          disabled={category === 'all' && sortMode === 'relevance'}
          className="text-xs font-semibold text-muted transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
        >
          Reset filters
        </button>
        {onDone && (
          <Button size="sm" onClick={onDone}>
            Done
          </Button>
        )}
      </div>
    </div>
  );

  const matchingArtistResults =
    category === 'all' && results.featuredResult?.kind === 'artist'
      ? orderedArtists.filter(artist => artist.id !== results.featuredResult?.item.id)
      : orderedArtists;
  const matchingAlbumResults =
    category === 'all' && results.featuredResult?.kind === 'album'
      ? orderedAlbums.filter(album => album.id !== results.featuredResult?.item.id)
      : orderedAlbums;
  const matchingPlaylistResults =
    category === 'all' && results.featuredResult?.kind === 'playlist'
      ? orderedPlaylists.filter(playlist => playlist.id !== results.featuredResult?.item.id)
      : orderedPlaylists;

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Search LYRA
          </p>
          <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
            Find your next listen
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Search tracks, artists, albums, playlists and podcasts.
          </p>
        </div>

        <form
          role="search"
          onSubmit={event => {
            event.preventDefault();
            saveRecentSearch(query);
          }}
          className="relative max-w-3xl"
        >
          <SearchIcon
            size={20}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <label htmlFor="catalogue-search" className="sr-only">
            Search the catalogue
          </label>
          <input
            id="catalogue-search"
            type="search"
            value={query}
            onChange={event => handleQueryChange(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') saveRecentSearch(query);
              if (event.key === 'Escape' && query) handleQueryChange('');
            }}
            placeholder="What do you want to hear?"
            autoFocus={!initialQuery}
            className="h-14 w-full appearance-none rounded-2xl border border-line bg-surface pl-12 pr-12 text-sm text-ink shadow-xs transition-colors placeholder:text-faint focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X size={17} />
            </button>
          )}
        </form>
      </header>

      {!query.trim() && (
        <div className="space-y-10 animate-fade-in">
          {recentSearches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                  <Clock size={13} aria-hidden="true" />
                  Recent searches
                </h2>
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="text-xs font-medium text-muted transition-colors hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Clear all
                </button>
              </div>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {recentSearches.map(term => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      handleQueryChange(term);
                      saveRecentSearch(term);
                    }}
                    className="shrink-0 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/60 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <SectionHeader
              title="Suggested for you"
              subtitle="Albums surfaced from your listening and saved music"
            />
            {suggestedAlbums.length > 0 ? (
              <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
                {suggestedAlbums.map(album => {
                  const tracks = SONGS.filter(song => song.albumId === album.id);
                  return (
                    <MediaCard
                      key={album.id}
                      title={album.title}
                      subtitle={album.artistName}
                      artwork={album.artwork}
                      meta={`${album.year} · ${album.trackIds.length} tracks`}
                      className="w-[70vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:shrink"
                      onOpen={() => onNavigate('album', album.id)}
                      onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
                    />
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Music2}
                title="No suggestions yet"
                description="Explore the catalogue and your recommendations will appear here."
              />
            )}
          </section>

          <section className="space-y-4">
            <SectionHeader
              title="Browse genres"
              subtitle="Start with a sound and explore from there"
              actionLabel="Explore all"
              onAction={() => onNavigate('discover')}
            />
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
              {GENRES.map(genre => {
                const artwork = genre.image ?? getGenreArtwork(genre.id);
                return (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => onNavigate('discover', genre.id)}
                    className="group relative flex h-32 w-[70vw] max-w-[250px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl border border-white/10 p-4 text-left transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto sm:max-w-none sm:shrink"
                  >
                    {artwork && (
                      <img
                        src={artwork}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                    />
                    <span className="relative z-10">
                      <span className="block text-sm font-semibold text-white">{genre.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-white/70">
                        {genre.tagline}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {suggestedArtists.length > 0 && (
            <section className="space-y-4">
              <SectionHeader
                title="Artists to explore"
                subtitle="Follow artists that are shaping your recommendations"
              />
              <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
                {suggestedArtists.map(artist => (
                  <ArtistCard
                    key={artist.id}
                    artist={artist}
                    onNavigate={onNavigate}
                    className="w-[190px] shrink-0 snap-start sm:w-auto sm:shrink"
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {query.trim() && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1">
              {filters.map(filter => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setCategoryFilter(filter.id)}
                  aria-pressed={category === filter.id}
                  className={cn(
                    'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    category === filter.id
                      ? 'bg-accent text-accent-contrast'
                      : 'border border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                  )}
                >
                  {filter.label}
                  <span className="ml-1.5 tabular-nums opacity-75">{filter.count}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIsFilterSheetOpen(true)}
              aria-label="Open search filters"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:hidden"
            >
              <Filter size={14} />
              Filters
            </button>
          </div>

          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_250px] lg:items-start lg:gap-6">
            <div className="min-w-0 space-y-8">
              {!hasVisibleResults ? (
                <EmptyState
                  icon={SearchIcon}
                  title={
                    results.hasResults
                      ? `No ${currentFilter.label.toLowerCase()} match “${query.trim()}”`
                      : `No matches for “${query.trim()}”`
                  }
                  description={
                    results.hasResults
                      ? 'Try another content type or reset your filters.'
                      : 'Check the spelling or try an artist, track, album, playlist, or podcast.'
                  }
                  action={
                    category !== 'all' || sortMode !== 'relevance' ? (
                      <Button variant="secondary" size="sm" onClick={resetFilters}>
                        Reset filters
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  {category === 'all' && results.featuredResult && (
                    <section>{renderFeaturedResult(results.featuredResult)}</section>
                  )}

                  {showTracks && orderedSongs.length > 0 && (
                    <section className="space-y-3">
                      <SectionHeader
                        title="Tracks"
                        subtitle={`${orderedSongs.length} matching track${orderedSongs.length === 1 ? '' : 's'}`}
                        actionLabel={
                          category === 'all' && orderedSongs.length > 5 ? 'View all' : undefined
                        }
                        onAction={
                          category === 'all' && orderedSongs.length > 5
                            ? () => setCategoryFilter('tracks')
                            : undefined
                        }
                      />
                      <div className="rounded-2xl border border-line bg-surface p-1.5 sm:p-2">
                        {orderedSongs
                          .slice(0, category === 'all' ? 5 : undefined)
                          .map((song, index) => (
                            <TrackRow
                              key={song.id}
                              song={song}
                              index={index}
                              playlistContext={orderedSongs}
                              onNavigate={onNavigate}
                              onAddToPlaylistClick={onOpenAddToPlaylist}
                            />
                          ))}
                      </div>
                    </section>
                  )}

                  {showArtists && matchingArtistResults.length > 0 && (
                    <section className="space-y-4">
                      <SectionHeader
                        title="Artists"
                        subtitle={`${matchingArtistResults.length} matching artist${matchingArtistResults.length === 1 ? '' : 's'}`}
                      />
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                        {matchingArtistResults.map(artist => (
                          <ArtistCard
                            key={artist.id}
                            artist={artist}
                            onNavigate={onNavigate}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  {showAlbums && matchingAlbumResults.length > 0 && (
                    <section className="space-y-3">
                      <SectionHeader
                        title="Albums"
                        subtitle={`${matchingAlbumResults.length} matching album${matchingAlbumResults.length === 1 ? '' : 's'}`}
                      />
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                        {matchingAlbumResults.map(album => {
                          const tracks = SONGS.filter(song => song.albumId === album.id);
                          return (
                            <MediaCard
                              key={album.id}
                              title={album.title}
                              subtitle={album.artistName}
                              artwork={album.artwork}
                              meta={`${album.year} · ${album.trackIds.length} tracks`}
                              onOpen={() => onNavigate('album', album.id)}
                              onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
                            />
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {showPlaylists && matchingPlaylistResults.length > 0 && (
                    <section className="space-y-3">
                      <SectionHeader
                        title="Playlists"
                        subtitle={`${matchingPlaylistResults.length} matching playlist${matchingPlaylistResults.length === 1 ? '' : 's'}`}
                      />
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                        {matchingPlaylistResults.map(playlist => {
                          const tracks = SONGS.filter(song => playlist.trackIds.includes(song.id));
                          return (
                            <MediaCard
                              key={playlist.id}
                              title={playlist.name}
                              subtitle={playlist.creator}
                              artwork={playlist.artwork}
                              meta={`${playlist.trackIds.length} tracks`}
                              onOpen={() => onNavigate('playlist', playlist.id)}
                              onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
                            />
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {showPodcasts && orderedPodcasts.length > 0 && (
                    <section className="space-y-3">
                      <SectionHeader
                        title="Podcasts"
                        subtitle={`${orderedPodcasts.length} matching episode${orderedPodcasts.length === 1 ? '' : 's'}`}
                        actionLabel={
                          category === 'all' && orderedPodcasts.length > 5 ? 'View all' : undefined
                        }
                        onAction={
                          category === 'all' && orderedPodcasts.length > 5
                            ? () => setCategoryFilter('podcasts')
                            : undefined
                        }
                      />
                      <div className="rounded-2xl border border-line bg-surface p-1.5 sm:p-2">
                        {orderedPodcasts
                          .slice(0, category === 'all' ? 5 : undefined)
                          .map((episode, index) => (
                            <TrackRow
                              key={episode.id}
                              song={episode}
                              index={index}
                              playlistContext={orderedPodcasts}
                              onNavigate={onNavigate}
                              onAddToPlaylistClick={onOpenAddToPlaylist}
                            />
                          ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </div>

            <aside className="sticky top-5 hidden rounded-2xl border border-line bg-surface p-4 lg:block">
              <SectionHeader title="Filters" subtitle="Refine these results" />
              <div className="mt-5">{renderFilterControls()}</div>
            </aside>
          </div>
        </div>
      )}

      <AnimatePresence>
        {isFilterSheetOpen && query.trim() && (
          <motion.div
            className="fixed inset-0 z-[100] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onKeyDown={event => {
              if (event.key === 'Escape') setIsFilterSheetOpen(false);
            }}
          >
            <button
              type="button"
              aria-label="Close search filters"
              onClick={() => setIsFilterSheetOpen(false)}
              className="absolute inset-0 bg-black/65"
            />
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="search-filter-title"
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-floating"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <h2 id="search-filter-title" className="text-lg font-semibold text-ink">
                  Search filters
                </h2>
                <button
                  type="button"
                  onClick={() => setIsFilterSheetOpen(false)}
                  aria-label="Close search filters"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <X size={18} />
                </button>
              </div>
              {renderFilterControls(() => setIsFilterSheetOpen(false))}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
