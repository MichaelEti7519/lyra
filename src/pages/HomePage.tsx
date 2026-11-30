import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  Mic,
  Play,
  Radio,
  Shuffle,
  Sparkles,
  Sliders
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
import { formatPlays, getFormattedDate, getGreeting } from '../utils/formatters';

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
  const { playTrack, startQuickMix, startSmartRadio, currentTrack } = usePlayer();
  const { getPersonalizedRecommendations, userPreferences } = useLibrary();

  const {
    recommendedTracks,
    becauseYouListenedTracks,
    jumpBackInTracks,
    podcastTracks,
    topArtist,
    topGenre
  } = getPersonalizedRecommendations();

  const featuredAlbum = ALBUMS[0]; // Burna Boy - African Giant & Beyond
  const featuredSong = SONGS.find(song => song.albumId === featuredAlbum.id) ?? SONGS[0];

  const filterTabs: Array<{ id: ContentFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'music', label: 'Music' },
    { id: 'podcasts', label: 'Podcasts' }
  ];

  // ─── SPOTLIGHT HERO ────────────────────────────────────────────────────────
  const renderSpotlight = () => (
    <section className="relative isolate overflow-hidden rounded-[28px] border border-line-strong/70 bg-surface p-6 shadow-floating sm:p-8 lg:min-h-[390px] lg:p-10">
      <img
        src={featuredAlbum.artwork}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-3xl"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/92 to-surface/20" />
      <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full border border-accent/20 bg-accent/5 blur-2xl" />

      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-center">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            <Sparkles size={14} />
            Spotlight
          </p>

          <h2 className="text-serif mt-4 text-[38px] leading-[0.96] text-ink sm:text-[50px] lg:text-[58px]">
            {featuredAlbum.title}
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
            {featuredAlbum.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-faint">
            <button
              type="button"
              onClick={() => onNavigate('artist', featuredAlbum.artistId)}
              className="font-semibold text-ink hover:underline"
            >
              {featuredAlbum.artistName}
            </button>
            <span aria-hidden="true">·</span>
            <span>{featuredAlbum.genre}</span>
            <span aria-hidden="true">·</span>
            <span>{featuredAlbum.year}</span>
            <span aria-hidden="true">·</span>
            <span>{featuredAlbum.trackIds.length} tracks</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() =>
                playTrack(featuredSong, SONGS.filter(s => s.albumId === featuredAlbum.id))
              }
            >
              <Play size={16} fill="currentColor" className="ml-0.5" />
              Play album
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={() => onNavigate('album', featuredAlbum.id)}
            >
              View tracklist
              <ArrowUpRight size={16} />
            </Button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('album', featuredAlbum.id)}
          aria-label={`Open ${featuredAlbum.title}`}
          className="group mx-auto w-full max-w-[260px] focus:outline-hidden"
        >
          <img
            src={featuredAlbum.artwork}
            alt={featuredAlbum.title}
            className="aspect-square w-full rounded-[22px] border border-white/10 object-cover shadow-[0_30px_70px_-28px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-[1.025]"
          />
        </button>
      </div>
    </section>
  );

  // ─── MADE FOR YOU SECTION ──────────────────────────────────────────────────
  const renderMadeForYou = () => (
    <section className="space-y-4">
      <SectionHeader
        title="Made for you"
        subtitle={`Daily mix tuned to your affinity for ${topGenre}`}
        actionLabel="Discover more"
        onAction={() => onNavigate('discover')}
      />
      <div className="grid gap-1 md:grid-cols-2 md:gap-x-4">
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
    </section>
  );

  // ─── BECAUSE YOU LISTENED SECTION ──────────────────────────────────────────
  const renderBecauseListened = () => {
    if (!topArtist) return null;
    return (
      <section className="space-y-4">
        <SectionHeader
          title={`Because you listened to ${topArtist.name}`}
          subtitle={`More from ${topArtist.name} and similar voices in ${topGenre}`}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {becauseYouListenedTracks.slice(0, 6).map(song => (
            <MediaCard
              key={song.id}
              title={song.title}
              subtitle={song.artistName}
              artwork={song.artwork}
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
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <Mic size={18} className="text-accent" />
            Podcasts & Human Shows
          </h2>
          <p className="text-xs text-muted">
            Unfiltered long-form conversations, science, and true stories
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PODCAST_SHOWS.map(show => {
          const ep = SONGS.find(s => s.artistId === show.id);
          return (
            <div
              key={show.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-4 transition-all hover:border-line-strong hover:bg-surface-2"
            >
              <div className="flex items-start gap-3">
                <img
                  src={show.artwork}
                  alt={show.title}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                    {show.category}
                  </span>
                  <h3 className="truncate text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                    {show.title}
                  </h3>
                  <p className="truncate text-xs text-muted">{show.host}</p>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-faint">
                {show.description}
              </p>

              <div className="mt-4 flex items-center justify-between pt-2 border-t border-line/50">
                <span className="text-[11px] text-faint">{show.totalEpisodes} episodes</span>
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
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );

  // ─── JUMP BACK IN SECTION ──────────────────────────────────────────────────
  const renderJumpBack = () => (
    <section className="space-y-4">
      <SectionHeader title="Jump back in" subtitle="Pick up from your frequent listening" />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {jumpBackInTracks.map(song => (
          <MediaCard
            key={song.id}
            title={song.title}
            subtitle={song.artistName}
            artwork={song.artwork}
            onOpen={() => onNavigate('album', song.albumId)}
            onPlay={() => playTrack(song, SONGS)}
          />
        ))}
      </div>
    </section>
  );

  // ─── EDITORIAL PLAYLISTS SECTION ───────────────────────────────────────────
  const renderEditorial = () => (
    <section className="space-y-4">
      <SectionHeader
        title="Editorial Playlists"
        subtitle="Curated human selections updated regularly"
        actionLabel="All playlists"
        onAction={() => onNavigate('library')}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {PLAYLISTS.map(playlist => {
          const tracks = SONGS.filter(song => playlist.trackIds.includes(song.id));
          return (
            <MediaCard
              key={playlist.id}
              title={playlist.name}
              subtitle={playlist.description}
              artwork={playlist.artwork}
              meta={`${playlist.trackIds.length} tracks`}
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

  return (
    <div className="space-y-12">
      {/* Header & Filter Switcher */}
      <header className="space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-faint">
              {getFormattedDate()}
            </p>
            <h1 className="text-serif mt-2 text-[32px] leading-none text-ink sm:text-[40px]">
              {getGreeting()}
            </h1>
            <p className="mt-2 text-sm text-muted">
              Personalized for you based on real human listening sessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={startQuickMix}>
              <Shuffle size={15} className="text-accent" />
              Quick mix
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => startSmartRadio(currentTrack ?? SONGS[0])}
            >
              <Radio size={15} className="text-accent" />
              Smart radio
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('customization')}
              title="Customize home screen layout"
            >
              <Sliders size={15} className="text-muted" />
              Customize
            </Button>
          </div>
        </div>

        {/* Category Filter Switcher */}
        <div className="flex items-center gap-2 pt-1 border-b border-line pb-3">
          {filterTabs.map(tab => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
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
      {sectionsToRender
        .filter(section => section.enabled)
        .map(section => (
          <React.Fragment key={section.id}>
            {renderDashboardSection(section.id)}
          </React.Fragment>
        ))}
    </div>
  );
};
