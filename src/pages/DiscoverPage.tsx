import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpRight,
  Heart,
  ListMusic,
  Music2,
  Play,
  Sparkles,
  X
} from 'lucide-react';
import { ActiveView, Song } from '../types';
import { GENRES, SONGS, ARTISTS, PLAYLISTS, ALBUMS } from '../data/musicData';
import { usePlayer } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { TrackRow } from '../components/common/TrackRow';
import { MediaCard } from '../components/ui/MediaCard';
import { ArtistCard } from '../components/common/ArtistCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { cn } from '../utils/cn';

interface DiscoverPageProps {
  initialGenreId?: string;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
}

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
  const matchingSong = matches ? SONGS.find(matches) : undefined;
  const matchingAlbum = matchingSong
    ? ALBUMS.find(album => album.id === matchingSong.albumId)
    : undefined;

  return (
    matchingAlbum?.artwork ??
    (genreId === 'podcasts'
      ? PLAYLISTS.find(playlist => playlist.id === 'playlist-podcasts-daily')?.artwork
      : undefined) ??
    ARTISTS[0]?.image
  );
};

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  initialGenreId,
  onNavigate,
  onOpenAddToPlaylist
}) => {
  const { playTrack } = usePlayer();
  const { getPersonalizedRecommendations, allPlaylists, likedSongIds, downloadedSongIds } =
    useLibrary();
  const [selectedGenreId, setSelectedGenreId] = useState<string | null>(initialGenreId ?? null);

  const { recommendedTracks, recommendedAlbums, topGenre } = getPersonalizedRecommendations();
  const selectedGenre = GENRES.find(genre => genre.id === selectedGenreId) ?? null;
  const discoveryTracks = recommendedTracks.filter(song => song.type !== 'podcast');
  const displayedSongs = selectedGenre
    ? SONGS.filter(genreMatches[selectedGenre.id] ?? (() => false))
    : discoveryTracks;
  const featuredAlbum =
    recommendedAlbums.find(album => !/podcast/i.test(album.genre)) ??
    ALBUMS.find(album => !/podcast/i.test(album.genre)) ??
    null;
  const recommendedSongIds = new Set(discoveryTracks.map(song => song.id));
  const recommendedPlaylists = allPlaylists
    .map(playlist => {
      const tracks = SONGS.filter(
        song => playlist.trackIds.includes(song.id) && song.type !== 'podcast'
      );
      const matchCount = tracks.filter(song => recommendedSongIds.has(song.id)).length;
      return { playlist, tracks, matchCount };
    })
    .filter(
      ({ playlist, tracks, matchCount }) =>
        playlist.id !== 'playlist-today-top-hits' && tracks.length > 0 && matchCount > 0
    )
    .sort((a, b) => b.matchCount - a.matchCount)
    .slice(0, 4);
  const recommendedPlaylistIds = new Set(
    recommendedPlaylists.map(({ playlist }) => playlist.id)
  );
  const editorialPlaylists = PLAYLISTS.filter(
    playlist =>
      playlist.id !== 'playlist-today-top-hits' && !recommendedPlaylistIds.has(playlist.id)
  );

  const playDiscoverMix = () => {
    if (discoveryTracks.length > 0) {
      playTrack(discoveryTracks[0], discoveryTracks);
    }
  };
  const browseGenres = () => {
    document.getElementById('discover-genres')?.scrollIntoView({ behavior: 'smooth' });
  };

  const quickAccessItems = [
    {
      label: 'Liked Songs',
      detail: `${likedSongIds.length} saved`,
      icon: Heart,
      onClick: () => onNavigate('liked-songs')
    },
    {
      label: 'Downloads',
      detail: `${downloadedSongIds.length} offline`,
      icon: ArrowDownToLine,
      onClick: () => onNavigate('library', 'downloads')
    },
    {
      label: 'Create Playlist',
      detail: `${allPlaylists.length} in your library`,
      icon: ListMusic,
      onClick: () => onNavigate('library', 'playlists')
    }
  ];

  return (
    <div className="space-y-9 sm:space-y-12">
      <header>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Explore LYRA
          </p>
          <h1 className="text-serif mt-2 text-[34px] leading-none text-ink sm:text-[42px]">
            Discover
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Find sounds worth staying for, from familiar favourites to new directions.
          </p>
        </div>
      </header>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(270px,0.7fr)]">
        <article className="group relative isolate flex min-h-[340px] overflow-hidden rounded-[26px] border border-white/10 bg-[#111018] shadow-[0_24px_70px_-38px_rgba(0,0,0,0.75)] sm:min-h-[380px]">
          {featuredAlbum && (
            <img
              src={featuredAlbum.artwork}
              alt=""
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10"
          />
          <div className="relative z-10 flex min-h-[340px] w-full flex-col items-start justify-end p-5 sm:min-h-[380px] sm:p-8">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
              
              Featured discovery
            </p>
            <p className="mb-1 text-xs font-medium text-white/65">
              {featuredAlbum?.artistName ?? 'LYRA'} · {topGenre}
            </p>
            <h2 className="text-serif max-w-2xl text-3xl leading-tight text-white sm:text-[42px]">
              {featuredAlbum?.title ?? 'Find your next sound'}
            </h2>
            <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
              {featuredAlbum?.description ??
                'Explore the catalogue by genre and find something new to play.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button
                size="md"
                disabled={discoveryTracks.length === 0}
                onClick={playDiscoverMix}
              >
                <Play size={15} fill="currentColor" className="ml-0.5" />
                Play Discover Mix
              </Button>
              <Button variant="secondary" size="md" onClick={browseGenres}>
                Browse Genres
                <ArrowUpRight size={15} />
              </Button>
            </div>
          </div>
        </article>

        <aside className="rounded-[26px] border border-line bg-surface p-4 sm:p-5">
          <SectionHeader title="Quick access" subtitle="Your library, one tap away" />
          <div className="mt-4 grid grid-cols-3 gap-2 xl:grid-cols-1">
            {quickAccessItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="group flex min-w-0 flex-col items-center gap-2 rounded-xl border border-line/80 bg-canvas/60 p-3 text-center transition-colors hover:border-line-strong hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent xl:flex-row xl:text-left"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent/15">
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold leading-tight text-ink sm:text-xs xl:text-sm">
                      {item.label}
                    </span>
                    <span className="mt-1 hidden truncate text-xs text-muted sm:block">
                      {item.detail}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="hidden shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 xl:block"
                  />
                </button>
              );
            })}
          </div>
        </aside>
      </section>

      <section id="discover-genres" className="scroll-mt-6 space-y-4">
        <SectionHeader
          title="Browse by genre"
          subtitle="Choose a sound to explore the catalogue"
          actionLabel={selectedGenre ? 'Clear filter' : undefined}
          onAction={selectedGenre ? () => setSelectedGenreId(null) : undefined}
        />

        {GENRES.length > 0 ? (
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {GENRES.map(genre => {
              const isSelected = selectedGenreId === genre.id;
              const artwork = genre.image ?? getGenreArtwork(genre.id);
              return (
                <button
                  key={genre.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedGenreId(isSelected ? null : genre.id)}
                  className={cn(
                    'group relative flex h-36 w-[72vw] max-w-[280px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl border p-4 text-left transition-colors sm:h-40 sm:w-auto sm:max-w-none sm:shrink',
                    isSelected
                      ? 'border-accent ring-2 ring-accent/70'
                      : 'border-white/10 hover:border-white/25',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                  )}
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
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5"
                  />
                  <span className="relative z-10">
                    <span className="block text-base font-semibold text-white">{genre.name}</span>
                    <span className="mt-1 block line-clamp-1 text-xs text-white/70">
                      {isSelected ? 'Filtering catalogue' : genre.tagline}
                    </span>
                  </span>
                  {isSelected && (
                    <span className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-1.5 text-white">
                      <X size={13} aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Music2}
            title="Genres are on the way"
            description="There are no genre categories to browse yet."
          />
        )}
      </section>

      <section className="space-y-4">
        <SectionHeader
          title={selectedGenre ? `${selectedGenre.name} tracks` : 'Recommended tracks'}
          subtitle={
            selectedGenre
              ? selectedGenre.tagline
              : 'A listening-based selection from your catalogue'
          }
          actionLabel={displayedSongs.length > 1 ? 'Play selection' : undefined}
          onAction={
            displayedSongs.length > 1
              ? () => playTrack(displayedSongs[0], displayedSongs)
              : undefined
          }
        />

        {displayedSongs.length === 0 ? (
          <EmptyState
            icon={Music2}
            title="Nothing in this genre yet"
            description="Try another genre — the catalogue is still growing."
            action={
              <Button variant="secondary" size="sm" onClick={() => setSelectedGenreId(null)}>
                Show everything
              </Button>
            }
          />
        ) : (
          <div className="rounded-xl border border-line bg-surface p-2">
            {displayedSongs.slice(0, 10).map((song, index) => (
              <TrackRow
                key={song.id}
                song={song}
                index={index}
                playlistContext={displayedSongs}
                onNavigate={onNavigate}
                onAddToPlaylistClick={onOpenAddToPlaylist}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Made for you"
          subtitle="Playlists with tracks that match your listening"
          actionLabel={allPlaylists.length > 0 ? 'See all' : undefined}
          onAction={
            allPlaylists.length > 0 ? () => onNavigate('library', 'playlists') : undefined
          }
        />
        {recommendedPlaylists.length > 0 ? (
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {recommendedPlaylists.map(({ playlist, tracks }) => (
              <MediaCard
                key={playlist.id}
                title={playlist.name}
                subtitle={playlist.creator}
                artwork={playlist.artwork}
                meta={`${tracks.length} tracks`}
                className="w-[70vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:shrink"
                onOpen={() => onNavigate('playlist', playlist.id)}
                onPlay={() => playTrack(tracks[0], tracks)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Music2}
            title="Your mix is taking shape"
            description="Play or save a few tracks and personalized playlists will show up here."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('library', 'playlists')}
              >
                Explore playlists
                <ArrowUpRight size={14} />
              </Button>
            }
          />
        )}
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Editorial collections"
          subtitle="Curated playlists from the LYRA catalogue"
        />
        {editorialPlaylists.length > 0 ? (
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {editorialPlaylists.map(playlist => {
              const tracks = SONGS.filter(song => playlist.trackIds.includes(song.id));
              return (
                <MediaCard
                  key={playlist.id}
                  title={playlist.name}
                  subtitle={playlist.creator}
                  artwork={playlist.artwork}
                  meta={`${playlist.trackIds.length} tracks`}
                  className="w-[70vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none sm:shrink"
                  onOpen={() => onNavigate('playlist', playlist.id)}
                  onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Music2}
            title="No collections to show"
            description="Curated collections will appear here when available."
          />
        )}
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Artists to explore"
          subtitle="Follow an artist to shape future recommendations"
          actionLabel="See all"
          onAction={() => onNavigate('library', 'artists')}
        />
        {ARTISTS.length > 0 ? (
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {ARTISTS.slice(0, 8).map(artist => (
              <ArtistCard
                key={artist.id}
                artist={artist}
                onNavigate={onNavigate}
                className="w-[190px] shrink-0 snap-start sm:w-auto sm:shrink"
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Music2}
            title="No artists to show yet"
            description="Artists from the catalogue will appear here."
          />
        )}
      </section>
    </div>
  );
};
