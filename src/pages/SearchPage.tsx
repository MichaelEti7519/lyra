import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  BadgeCheck,
  Check,
  Clock,
  Play,
  Radio,
  Search as SearchIcon,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  UserX,
  X
} from 'lucide-react';
import { ActiveView, Song } from '../types';
import { SONGS, ALBUMS, ARTISTS, PLAYLISTS, GENRES } from '../data/musicData';
import { TrackRow } from '../components/common/TrackRow';
import { MediaCard } from '../components/ui/MediaCard';
import { ArtistCard } from '../components/common/ArtistCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { formatPlays } from '../utils/formatters';
import { cn } from '../utils/cn';

interface SearchPageProps {
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  initialQuery?: string;
}

type CategoryFilter = 'all' | 'artists' | 'songs' | 'albums' | 'playlists' | 'podcasts';

const STORAGE_RECENT_SEARCHES = 'lyra_recent_searches';
const TRENDING_SEARCHES = [
  'Burna Boy',
  'The Weeknd',
  'Billie Eilish',
  'Kendrick Lamar',
  'Afrobeats',
  'SZA',
  'Tame Impala',
  'Huberman Lab',
  'Darknet Diaries'
];

export const SearchPage: React.FC<SearchPageProps> = ({
  onNavigate,
  onOpenAddToPlaylist,
  initialQuery = ''
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_RECENT_SEARCHES);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const { userPlaylists, isArtistFollowed, toggleFollowArtist } = useLibrary();
  const { playTrack, startSmartRadio } = usePlayer();

  const allPlaylists = useMemo(() => [...PLAYLISTS, ...userPlaylists], [userPlaylists]);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setQuery(initialQuery);
    }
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

  // Real-time multi-dimensional search
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        songs: [] as Song[],
        artists: [],
        albums: [],
        playlists: [],
        podcasts: [] as Song[],
        hasResults: false,
        topArtist: null
      };
    }

    const songs = SONGS.filter(
      song =>
        song.type !== 'podcast' &&
        (
          song.title.toLowerCase().includes(q) ||
          song.artistName.toLowerCase().includes(q) ||
          song.genre.toLowerCase().includes(q) ||
          song.albumTitle.toLowerCase().includes(q)
        )
    );

    const artists = ARTISTS.filter(
      artist =>
        artist.name.toLowerCase().includes(q) ||
        artist.genres.some(genre => genre.toLowerCase().includes(q))
    );

    const albums = ALBUMS.filter(
      album =>
        album.title.toLowerCase().includes(q) ||
        album.artistName.toLowerCase().includes(q) ||
        album.genre.toLowerCase().includes(q)
    );

    const playlists = allPlaylists.filter(
      playlist =>
        playlist.name.toLowerCase().includes(q) ||
        playlist.description.toLowerCase().includes(q)
    );

    const podcasts = SONGS.filter(
      song =>
        song.type === 'podcast' &&
        (song.title.toLowerCase().includes(q) ||
          song.artistName.toLowerCase().includes(q) ||
          song.genre.toLowerCase().includes(q))
    );

    // Spotify-style top artist match (exact or highest relevance)
    const exactArtistMatch = artists.find(a => a.name.toLowerCase() === q);
    const topArtist = exactArtistMatch || (artists.length > 0 ? artists[0] : null);

    return {
      songs,
      artists,
      albums,
      playlists,
      podcasts,
      hasResults: songs.length + artists.length + albums.length + playlists.length + podcasts.length > 0,
      topArtist
    };
  }, [query, allPlaylists]);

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
    { id: 'artists', label: 'Artists', count: results.artists.length },
    { id: 'songs', label: 'Songs', count: results.songs.length },
    { id: 'albums', label: 'Albums', count: results.albums.length },
    { id: 'playlists', label: 'Playlists', count: results.playlists.length },
    { id: 'podcasts', label: 'Podcasts', count: results.podcasts.length }
  ];

  const showSongs = (category === 'all' || category === 'songs') && results.songs.length > 0;
  const showArtists =
    (category === 'all' || category === 'artists') && results.artists.length > 0;
  const showAlbums = (category === 'all' || category === 'albums') && results.albums.length > 0;
  const showPlaylists =
    (category === 'all' || category === 'playlists') && results.playlists.length > 0;
  const showPodcasts =
    (category === 'all' || category === 'podcasts') && results.podcasts.length > 0;

  // Handle top artist hit playback
  const handlePlayTopArtist = (artistId: string) => {
    const artistTracks = SONGS.filter(s => s.artistId === artistId);
    if (artistTracks.length > 0) {
      playTrack(artistTracks[0], artistTracks);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Live Search Input */}
      <header className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Real-Time Search</p>
          <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
            Explore Artists, Tracks & Podcasts
          </h1>
        </div>

        <div className="relative max-w-2xl">
          <SearchIcon
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
            }}
            onKeyDown={event => {
              if (event.key === 'Enter') saveRecentSearch(query);
            }}
            placeholder="Search artists, songs, podcasts, or genres..."
            aria-label="Search the catalogue"
            autoFocus={!initialQuery}
            className="h-12 w-full appearance-none rounded-full border border-line bg-surface pl-12 pr-12 text-sm text-ink placeholder:text-faint focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none transition-all shadow-xs [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      {/* Browsing State (When query is empty) */}
      {!query.trim() && (
        <div className="space-y-10 animate-fade-in">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                  <Clock size={13} />
                  Recent searches
                </h2>
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="text-xs font-medium text-muted transition-colors hover:text-danger"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map(term => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      saveRecentSearch(term);
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-surface-2"
                  >
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Trending Searches */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
              <TrendingUp size={13} className="text-accent" />
              Popular searches
            </h2>
            <div className="flex flex-wrap gap-2">
              {TRENDING_SEARCHES.map(term => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setQuery(term);
                    saveRecentSearch(term);
                  }}
                  className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-muted transition-all hover:border-accent/60 hover:text-ink hover:bg-surface-2"
                >
                  {term}
                </button>
              ))}
            </div>
          </section>

          {/* Real-time Artist Discovery Carousel / Grid */}
          <section className="space-y-4">
            <SectionHeader
              title="Artists to browse & follow"
              subtitle="Follow real creators to tailor your daily mixes and recommendations"
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
              {ARTISTS.map(artist => (
                <ArtistCard
                  key={artist.id}
                  artist={artist}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>

          {/* Browse Genres & Categories */}
          <section className="space-y-4">
            <SectionHeader
              title="Browse categories"
              actionLabel="Open discover"
              onAction={() => onNavigate('discover')}
            />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {GENRES.slice(0, 4).map(genre => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => onNavigate('discover', genre.id)}
                  className="group relative flex h-28 items-end overflow-hidden rounded-xl border border-line p-3 text-left transition-transform hover:scale-[1.02]"
                >
                  {genre.image && (
                    <img
                      src={genre.image}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10"
                  />
                  <span className="relative z-10">
                    <span className="block text-sm font-semibold text-white">
                      {genre.name}
                    </span>
                    <span className="text-[11px] text-white/70 line-clamp-1">{genre.tagline}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Real-Time Live Results */}
      {query.trim() && (
        <div className="space-y-8 animate-fade-in">
          {/* Category Filter Pills */}
          {results.hasResults && (
            <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-1">
              {filters.map(filter => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setCategory(filter.id)}
                  aria-pressed={category === filter.id}
                  className={cn(
                    'shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all shadow-xs',
                    category === filter.id
                      ? 'bg-accent text-accent-contrast shadow-sm'
                      : 'border border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                  )}
                >
                  {filter.label}
                  <span className="ml-1.5 tabular-nums opacity-75">{filter.count}</span>
                </button>
              ))}
            </div>
          )}

          {!results.hasResults ? (
            <EmptyState
              icon={SearchIcon}
              title={`No matches for “${query.trim()}”`}
              description="Check the spelling or try searching for another artist, song, album, or podcast."
            />
          ) : (
            <>
              {/* Spotify-Style "Top Result" + Top Songs layout */}
              {category === 'all' && results.topArtist && (
                <section className="grid gap-6 lg:grid-cols-12">
                  {/* Top Result Card */}
                  <div className="lg:col-span-5">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint mb-3">
                      Top Result
                    </h2>
                    <article className="flex flex-col justify-between rounded-xl border border-line bg-surface p-5 transition-colors hover:bg-surface-2">
                      <div className="flex items-start gap-5">
                        <button
                          type="button"
                          onClick={() => onNavigate('artist', results.topArtist!.id)}
                          aria-label={`View ${results.topArtist.name}`}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full"
                        >
                          <img
                            src={results.topArtist.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                            Artist
                          </span>
                          <button
                            type="button"
                            onClick={() => onNavigate('artist', results.topArtist!.id)}
                            className="mt-1 flex items-center gap-1.5 text-left text-xl font-semibold leading-tight text-ink hover:text-accent"
                          >
                            {results.topArtist.name}
                            {results.topArtist.verified && (
                              <BadgeCheck size={18} className="text-accent shrink-0" />
                            )}
                          </button>
                          <p className="mt-1 text-xs text-muted">
                            {formatPlays(results.topArtist.monthlyListeners)} monthly listeners
                          </p>
                          <p className="mt-0.5 text-xs text-faint">
                            {results.topArtist.genres.join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-line pt-3">
                        <button
                          type="button"
                          onClick={() => toggleFollowArtist(results.topArtist!.id)}
                          aria-pressed={isArtistFollowed(results.topArtist.id)}
                          className={cn(
                            'flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors',
                            isArtistFollowed(results.topArtist.id)
                              ? 'border-accent/40 bg-accent/10 text-accent'
                              : 'border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2'
                          )}
                        >
                          {isArtistFollowed(results.topArtist.id) ? (
                            <>
                              <Check size={14} />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus size={14} />
                              <span>Follow</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePlayTopArtist(results.topArtist!.id)}
                          aria-label={`Play ${results.topArtist.name}`}
                          className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas transition-colors hover:bg-accent hover:text-accent-contrast"
                        >
                          <Play size={16} fill="currentColor" className="ml-0.5" />
                        </button>
                      </div>
                    </article>
                  </div>

                  {/* Top Songs next to Top Result */}
                  <div className="lg:col-span-7">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                        Songs
                      </h2>
                      {results.songs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => playTrack(results.songs[0], results.songs)}
                          className="text-xs font-semibold text-accent hover:underline"
                        >
                          Play all
                        </button>
                      )}
                    </div>

                    <div className="rounded-2xl border border-line bg-surface/70 p-2">
                      {results.songs.slice(0, 4).map((song, index) => (
                        <TrackRow
                          key={song.id}
                          song={song}
                          index={index}
                          playlistContext={results.songs}
                          onNavigate={onNavigate}
                          onAddToPlaylistClick={onOpenAddToPlaylist}
                        />
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Artists Result Shelf */}
              {showArtists && (
                <section className="space-y-4">
                  <SectionHeader
                    title="Artists"
                    subtitle={`${results.artists.length} matching artist${results.artists.length === 1 ? '' : 's'}`}
                  />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
                    {results.artists.map(artist => (
                      <ArtistCard
                        key={artist.id}
                        artist={artist}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Songs Shelf (Full list if not 'all' or in addition) */}
              {showSongs && (category === 'songs' || results.songs.length > 4) && (
                <section className="space-y-3">
                  <SectionHeader
                    title="All Songs"
                    subtitle={`${results.songs.length} track${results.songs.length === 1 ? '' : 's'}`}
                    actionLabel="Play all"
                    onAction={() => playTrack(results.songs[0], results.songs)}
                  />
                  <div className="rounded-2xl border border-line bg-surface p-2">
                    {results.songs.map((song, index) => (
                      <TrackRow
                        key={song.id}
                        song={song}
                        index={index}
                        playlistContext={results.songs}
                        onNavigate={onNavigate}
                        onAddToPlaylistClick={onOpenAddToPlaylist}
                      />
                    ))}
                  </div>
                </section>
              )}

              {showPodcasts && (
                <section className="space-y-3">
                  <SectionHeader
                    title="Podcasts"
                    subtitle={`${results.podcasts.length} matching episode${results.podcasts.length === 1 ? '' : 's'}`}
                  />
                  <div className="rounded-xl border border-line bg-surface p-2">
                    {results.podcasts.map((episode, index) => (
                      <TrackRow
                        key={episode.id}
                        song={episode}
                        index={index}
                        playlistContext={results.podcasts}
                        onNavigate={onNavigate}
                        onAddToPlaylistClick={onOpenAddToPlaylist}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Albums Shelf */}
              {showAlbums && (
                <section className="space-y-3">
                  <SectionHeader
                    title="Albums"
                    subtitle={`${results.albums.length} album${results.albums.length === 1 ? '' : 's'}`}
                  />
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {results.albums.map(album => {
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

              {/* Playlists Shelf */}
              {showPlaylists && (
                <section className="space-y-3">
                  <SectionHeader
                    title="Playlists"
                    subtitle={`${results.playlists.length} playlist${results.playlists.length === 1 ? '' : 's'}`}
                  />
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {results.playlists.map(playlist => {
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
            </>
          )}
        </div>
      )}
    </div>
  );
};
