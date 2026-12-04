import React, { useState } from 'react';
import { Music2, Play, Radio, X } from 'lucide-react';
import { ActiveView, Song } from '../types';
import { GENRES, SONGS, ARTISTS, PLAYLISTS } from '../data/musicData';
import { usePlayer } from '../context/PlayerContext';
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

export const DiscoverPage: React.FC<DiscoverPageProps> = ({
  initialGenreId,
  onNavigate,
  onOpenAddToPlaylist
}) => {
  const { playTrack, startSmartRadio, currentTrack } = usePlayer();
  const [selectedGenreId, setSelectedGenreId] = useState<string | null>(initialGenreId ?? null);

  const selectedGenre = GENRES.find(genre => genre.id === selectedGenreId) ?? null;
  const displayedSongs = selectedGenre
    ? SONGS.filter(genreMatches[selectedGenre.id] ?? (() => false))
    : SONGS;

  return (
    <div className="space-y-12">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-faint">Discover</p>
          <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
            Find your next favourite
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Genre deep-dives, editorial collections and artists worth following.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => playTrack(SONGS[0], SONGS)}>
            <Play size={14} fill="currentColor" />
            Global mix
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => startSmartRadio(currentTrack ?? SONGS[0])}
          >
            <Radio size={15} className="text-accent" />
            Smart radio
          </Button>
        </div>
      </header>

      <section className="space-y-4">
        <SectionHeader
          title="Browse by genre"
          subtitle="Tap a genre to filter the catalogue below"
          actionLabel={selectedGenre ? 'Clear filter' : undefined}
          onAction={selectedGenre ? () => setSelectedGenreId(null) : undefined}
        />

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {GENRES.map(genre => {
            const isSelected = selectedGenreId === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedGenreId(isSelected ? null : genre.id)}
                className={cn(
                  'group relative flex h-28 flex-col justify-end overflow-hidden rounded-xl border p-3.5 text-left transition-colors',
                  isSelected
                    ? 'border-accent ring-2 ring-accent'
                    : 'border-line hover:border-line-strong'
                )}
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
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/10"
                />
                <span className="relative z-10">
                  <span className="block text-sm font-semibold text-white">{genre.name}</span>
                  <span className="mt-0.5 line-clamp-1 block text-xs text-white/70">
                    {isSelected ? 'Filtering catalogue' : genre.tagline}
                  </span>
                </span>
                {isSelected && (
                  <span className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1 text-black">
                    <X size={12} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader
          title={selectedGenre ? selectedGenre.name : 'Trending now'}
          subtitle={
            selectedGenre
              ? selectedGenre.tagline
              : 'Browse tracks from across the LYRA catalogue'
          }
          actionLabel={displayedSongs.length > 8 ? 'Play all' : undefined}
          onAction={
            displayedSongs.length > 8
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
            {displayedSongs.slice(0, 12).map((song, index) => (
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
        <SectionHeader title="Editorial collections" subtitle="Hand-built by the LYRA curators" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {PLAYLISTS.map(playlist => {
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

      <section className="space-y-4">
        <SectionHeader title="Artists to watch" subtitle="Names defining the next year of sound" />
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
    </div>
  );
};
