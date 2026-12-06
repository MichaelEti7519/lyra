import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownToLine,
  ArrowUpRight,
  Disc3,
  Heart,
  ListMusic,
  Mic,
  Play
} from 'lucide-react';
import { ActiveView, Song, DashboardSectionId } from '../types';
import { SONGS, ALBUMS, ARTISTS, PLAYLISTS, PODCAST_SHOWS } from '../data/musicData';
import { usePlayer } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { TrackRow } from '../components/common/TrackRow';
import { MediaCard } from '../components/ui/MediaCard';
import { ArtistCard } from '../components/common/ArtistCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDuration } from '../utils/formatters';

interface HomePageProps {
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  initialFilter?: 'all' | 'music' | 'podcasts';
}

type ContentFilter = 'all' | 'music' | 'podcasts';

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenAddToPlaylist,
  initialFilter = 'all'
}) => {
  const [filter, setFilter] = useState<ContentFilter>(initialFilter);
  const { playTrack, history } = usePlayer();
  const {
    getPersonalizedRecommendations,
    userPreferences,
    likedSongIds,
    allPlaylists,
    downloadedSongIds,
    isAlbumSaved,
    toggleSaveAlbum
  } = useLibrary();

  const {
    recommendedTracks,
    becauseYouListenedTracks,
    jumpBackInTracks,
    podcastTracks,
    topArtist,
    topGenre,
    recommendedAlbums
  } = getPersonalizedRecommendations();

  const featuredAlbum = recommendedAlbums[0] ?? ALBUMS[0] ?? null;
  const featuredAlbumTracks = featuredAlbum
    ? SONGS.filter(song => song.albumId === featuredAlbum.id)
    : [];
  const featuredSong = featuredAlbumTracks[0] ?? null;
  const featuredAlbumDuration = featuredAlbumTracks.reduce((total, song) => total + song.duration, 0);
  const recommendedAlbumCards = [...recommendedAlbums, ...ALBUMS]
    .filter(
      (album, index, albums) =>
        album.id !== featuredAlbum?.id &&
        albums.findIndex(candidate => candidate.id === album.id) === index
    )
    .slice(0, 4);

  const filterTabs: Array<{ id: ContentFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'music', label: 'Music' },
    { id: 'podcasts', label: 'Podcasts' }
  ];

  // ─── SPOTLIGHT HERO ────────────────────────────────────────────────────────
  const renderSpotlight = () => {
    if (!featuredAlbum) {
      return (
        <EmptyState
          icon={Disc3}
          title="Your next album is waiting"
          description="Explore the catalogue to find something new to play."
          action={
            <Button variant="secondary" onClick={() => onNavigate('discover')}>
              Explore music
              <ArrowUpRight size={15} />
            </Button>
          }
        />
      );
    }

    return (
      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)]">
        <article className="group relative isolate flex min-h-[360px] flex-col overflow-hidden rounded-[26px] border border-white/10 bg-[#111018] shadow-[0_24px_70px_-38px_rgba(0,0,0,0.8)] sm:min-h-[420px]">
          <img
            src={featuredAlbum.artwork}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
            fetchPriority="high"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-black/55 via-black/15 to-black/85"
          />

          <div className="relative z-10 flex min-h-[360px] flex-1 flex-col justify-between p-5 sm:min-h-[420px] sm:p-8">
            <div>
              <span className="inline-flex rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90">
                Featured for you
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center py-5">
              <button
                type="button"
                onClick={() => featuredSong && playTrack(featuredSong, featuredAlbumTracks)}
                disabled={!featuredSong}
                aria-label={featuredSong ? `Play ${featuredAlbum.title}` : 'No tracks available'}
                className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md transition duration-200 hover:scale-105 hover:bg-accent hover:text-accent-contrast focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play size={23} fill="currentColor" className="ml-1" />
              </button>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-serif text-[28px] leading-tight text-white sm:text-[42px]">
                  <button
                    type="button"
                    onClick={() => onNavigate('album', featuredAlbum.id)}
                    aria-label={`Album details: ${featuredAlbum.title}`}
                    className="text-left transition-colors hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {featuredAlbum.title}
                  </button>
                </h2>
                <p className="mt-1.5 hidden max-w-xl text-xs leading-relaxed text-white/65 sm:line-clamp-2 sm:block sm:text-sm">
                  {featuredAlbum.description}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/65 sm:text-sm">
                  <button
                    type="button"
                    onClick={() => onNavigate('artist', featuredAlbum.artistId)}
                    className="font-medium text-white transition-colors hover:text-accent"
                  >
                    {featuredAlbum.artistName}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{featuredAlbum.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {featuredAlbumTracks.length} tracks
                    {featuredAlbumDuration > 0 && ` · ${formatDuration(featuredAlbumDuration)}`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleSaveAlbum(featuredAlbum.id)}
                aria-label={isAlbumSaved(featuredAlbum.id) ? 'Remove album from saved' : 'Save album'}
                aria-pressed={isAlbumSaved(featuredAlbum.id)}
                className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/90 backdrop-blur transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Heart
                  size={20}
                  fill={isAlbumSaved(featuredAlbum.id) ? 'currentColor' : 'none'}
                  className={isAlbumSaved(featuredAlbum.id) ? 'text-accent' : ''}
                />
              </button>
            </div>
          </div>
        </article>

        <section aria-label="Albums for you" className="min-w-0 space-y-4">
          <SectionHeader
            title="Albums for you"
            subtitle={`More to explore in ${topGenre}`}
            actionLabel="Explore"
            onAction={() => onNavigate('discover')}
          />
          {recommendedAlbumCards.length > 0 ? (
            <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 xl:gap-3">
              {recommendedAlbumCards.map(album => {
                const albumTracks = SONGS.filter(song => song.albumId === album.id);
                return (
                  <article
                    key={album.id}
                    className="group relative h-[176px] min-w-[76vw] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-surface-2 sm:h-[184px] sm:min-w-0"
                  >
                    <img
                      src={album.artwork}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/10"
                    />
                    <button
                      type="button"
                      onClick={() => onNavigate('album', album.id)}
                      aria-label={`Open ${album.title}`}
                      className="absolute inset-0 z-10 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent"
                    >
                      <span className="absolute inset-x-3 bottom-3 block pr-11">
                        <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.15em] text-white/65">
                          {album.genre} · {album.year}
                        </span>
                        <span className="mt-1 block truncate text-lg font-semibold leading-tight text-white">
                          {album.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-white/70">
                          {album.artistName}
                        </span>
                      </span>
                    </button>
                    {albumTracks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => playTrack(albumTracks[0], albumTracks)}
                        aria-label={`Play ${album.title}`}
                        className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-contrast shadow-lg transition duration-200 hover:scale-105 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <Play size={14} fill="currentColor" className="ml-0.5" />
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={Disc3}
              title="No albums to show yet"
              description="More album recommendations will appear as the catalogue grows."
              className="py-8"
            />
          )}
        </section>
      </section>
    );
  };

  // ─── MADE FOR YOU SECTION ──────────────────────────────────────────────────
  const renderMadeForYou = () => (
    <section className="space-y-4">
      <SectionHeader
        title="Made for you"
        subtitle={`Daily mix tuned to your affinity for ${topGenre}`}
        actionLabel="Discover more"
        onAction={() => onNavigate('discover')}
      />
      {recommendedTracks.length > 0 ? (
        <div className="grid gap-1 rounded-2xl border border-line/80 bg-surface/45 p-2 sm:grid-cols-2 sm:gap-x-3 sm:p-3">
          {recommendedTracks.slice(0, 6).map((song, index) => (
            <TrackRow
              key={song.id}
              song={song}
              index={index}
              playlistContext={recommendedTracks}
              onNavigate={onNavigate}
              onAddToPlaylistClick={onOpenAddToPlaylist}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Disc3}
          title="Your mix is taking shape"
          description="Play or save a few tracks and LYRA will build recommendations around them."
          action={
            <Button variant="secondary" onClick={() => onNavigate('discover')}>
              Explore music
              <ArrowUpRight size={15} />
            </Button>
          }
        />
      )}
    </section>
  );

  // ─── BECAUSE YOU LISTENED SECTION ──────────────────────────────────────────
  const renderBecauseListened = () => {
    if (!topArtist) return null;
    if (becauseYouListenedTracks.length === 0) return null;

    return (
      <section className="space-y-4">
        <SectionHeader
          title={`Because you listened to ${topArtist.name}`}
          subtitle={`More from ${topArtist.name} and similar voices in ${topGenre}`}
        />
        <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
          {becauseYouListenedTracks.slice(0, 6).map(song => (
            <MediaCard
              key={song.id}
              title={song.title}
              subtitle={song.artistName}
              artwork={song.artwork}
              className="w-[166px] shrink-0 snap-start sm:w-auto sm:shrink"
              onOpen={() => onNavigate('album', song.albumId)}
              onPlay={() => playTrack(song, becauseYouListenedTracks)}
            />
          ))}
        </div>
      </section>
    );
  };

  // ─── PODCASTS SECTION ──────────────────────────────────────────────────────
  const renderPodcasts = () => (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
            <Mic size={18} className="text-accent" />
            Podcasts & Shows
          </h2>
          <p className="text-xs text-muted">
            Unfiltered long-form conversations, science, and true stories
          </p>
        </div>
      </div>

      <div className="divide-y divide-line border-y border-line">
        {PODCAST_SHOWS.map(show => {
          const ep = SONGS.find(s => s.artistId === show.id);
          return (
            <article
              key={show.id}
              className="flex items-center gap-3 py-3 sm:gap-4"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <img
                  src={show.artwork}
                  alt={show.title}
                  className="h-12 w-12 shrink-0 rounded-md object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {show.title}
                  </p>
                  <p className="truncate text-xs text-muted">{show.host} · {show.category}</p>
                </div>
              </div>
              <p className="hidden max-w-xs flex-1 truncate text-xs text-faint lg:block">
                {show.description}
              </p>
              <span className="hidden text-xs tabular-nums text-faint sm:block">
                {show.totalEpisodes} episodes
              </span>
              {ep && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => playTrack(ep, podcastTracks)}
                >
                  <Play size={13} fill="currentColor" />
                  Listen
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );

  // ─── JUMP BACK IN SECTION ──────────────────────────────────────────────────
  const renderJumpBack = () => {
    const recentHistory = history
      .filter(song => filter !== 'music' || song.type !== 'podcast')
      .slice(0, 6);
    const hasRecentHistory = recentHistory.length > 0;
    const tracks = hasRecentHistory ? recentHistory : jumpBackInTracks.slice(0, 6);

    return (
      <section className="space-y-4">
        <SectionHeader
          title={hasRecentHistory ? 'Recently played' : 'Jump back in'}
          subtitle={
            hasRecentHistory
              ? 'Pick up where you left off'
              : 'Your familiar tracks, based on what you play and save'
          }
        />
        {tracks.length > 0 ? (
          <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {tracks.map(song => (
              <MediaCard
                key={song.id}
                title={song.title}
                subtitle={song.artistName}
                artwork={song.artwork}
                className="w-[166px] shrink-0 snap-start sm:w-auto sm:shrink"
                onOpen={() => onNavigate('album', song.albumId)}
                onPlay={() => playTrack(song, tracks)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Disc3}
            title="Nothing in your recent plays"
            description="Play a track and it will be easy to find here next time."
            action={
              <Button variant="secondary" onClick={() => onNavigate('discover')}>
                Find something to play
                <ArrowUpRight size={15} />
              </Button>
            }
          />
        )}
      </section>
    );
  };

  const renderLibraryShortcuts = () => {
    const shortcuts = [
      {
        label: 'Liked songs',
        count: likedSongIds.length,
        unit: 'saved tracks',
        icon: Heart,
        view: 'liked-songs' as ActiveView,
        entityId: undefined
      },
      {
        label: 'Playlists',
        count: allPlaylists.length,
        unit: 'in your library',
        icon: ListMusic,
        view: 'library' as ActiveView,
        entityId: 'playlists'
      },
      {
        label: 'Downloads',
        count: downloadedSongIds.length,
        unit: 'available offline',
        icon: ArrowDownToLine,
        view: 'library' as ActiveView,
        entityId: 'downloads'
      }
    ];

    return (
      <section aria-label="Library shortcuts" className="grid grid-cols-3 gap-2 sm:gap-3">
        {shortcuts.map(shortcut => {
          const Icon = shortcut.icon;
          return (
            <button
              key={shortcut.label}
              type="button"
              onClick={() => onNavigate(shortcut.view, shortcut.entityId)}
              className="group flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-surface/60 p-3 text-left transition-colors hover:border-line-strong hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-row sm:items-center sm:gap-3 sm:rounded-2xl sm:p-4"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent/15 sm:h-10 sm:w-10 sm:rounded-xl">
                <Icon size={17} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold text-ink sm:text-sm">
                  {shortcut.label}
                </span>
                <span className="mt-0.5 block truncate text-[10px] text-muted sm:text-xs">
                  {shortcut.count} {shortcut.unit}
                </span>
              </span>
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="ml-auto hidden shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block"
              />
            </button>
          );
        })}
      </section>
    );
  };

  // ─── EDITORIAL PLAYLISTS SECTION ───────────────────────────────────────────
  const renderEditorial = () => (
    <section className="space-y-4">
      <SectionHeader
        title="Editorial Playlists"
        subtitle="Curated human selections updated regularly"
        actionLabel="All playlists"
        onAction={() => onNavigate('library')}
      />
      <div className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {PLAYLISTS.map(playlist => {
          const tracks = SONGS.filter(song => playlist.trackIds.includes(song.id));
          return (
            <MediaCard
              key={playlist.id}
              title={playlist.name}
              subtitle={playlist.description}
              artwork={playlist.artwork}
              meta={`${playlist.trackIds.length} tracks`}
              className="w-[166px] shrink-0 snap-start sm:w-auto sm:shrink"
              onOpen={() => onNavigate('playlist', playlist.id)}
              onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
            />
          );
        })}
      </div>
    </section>
  );

  // ─── ARTISTS TO FOLLOW SECTION ─────────────────────────────────────────────
  const renderArtists = () => (
    <section className="space-y-4">
      <SectionHeader title="Artists to follow" subtitle="Icons defining modern music" />
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 md:grid-cols-4">
        {ARTISTS.map(artist => (
          <ArtistCard
            key={artist.id}
            artist={artist}
            onNavigate={onNavigate}
            className="w-[176px] shrink-0 snap-start sm:w-auto sm:shrink"
          />
        ))}
      </div>
    </section>
  );

  const renderDashboardSection = (id: DashboardSectionId) => {
    switch (id) {
      case 'spotlight':
        return filter !== 'podcasts' ? renderSpotlight() : null;
      case 'made-for-you':
        return filter !== 'podcasts' ? renderMadeForYou() : null;
      case 'because-listened':
        return filter !== 'podcasts' && topArtist ? renderBecauseListened() : null;
      case 'podcasts':
        return filter !== 'music' ? renderPodcasts() : null;
      case 'jump-back':
        return filter !== 'podcasts' ? renderJumpBack() : null;
      case 'editorial':
        return filter !== 'podcasts' ? renderEditorial() : null;
      case 'artists':
        return filter !== 'podcasts' ? renderArtists() : null;
      default:
        return null;
    }
  };

  const sectionsToRender = userPreferences?.dashboardSections ?? [
    { id: 'spotlight', label: 'Spotlight', enabled: true },
    { id: 'made-for-you', label: 'Made For You', enabled: true },
    { id: 'because-listened', label: 'Because You Listened', enabled: true },
    { id: 'jump-back', label: 'Jump Back In', enabled: true },
    { id: 'podcasts', label: 'Podcasts', enabled: true },
    { id: 'editorial', label: 'Editorial', enabled: true },
    { id: 'artists', label: 'Artists', enabled: true }
  ];
  const enabledSections = sectionsToRender.filter(section => section.enabled);

  return (
    <div className="space-y-5 sm:space-y-7">
      <header className="flex justify-end">
        <h1 className="sr-only">Home</h1>
        <div role="group" aria-label="Filter home content" className="flex items-center gap-1">
          {filterTabs.map(tab => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={isActive}
                className={`relative rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive ? 'text-ink' : 'text-muted hover:text-ink hover:bg-surface-2'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="home-filter-pill"
                    className="absolute inset-0 rounded-full bg-surface-2 border border-line shadow-xs"
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Dynamic Customizable Dashboard Sections */}
      {enabledSections.map(section => (
        <React.Fragment key={section.id}>
          {renderDashboardSection(section.id)}
          {section.id === 'spotlight' && renderLibraryShortcuts()}
        </React.Fragment>
      ))}
      {!enabledSections.some(section => section.id === 'spotlight') && renderLibraryShortcuts()}
    </div>
  );
};
