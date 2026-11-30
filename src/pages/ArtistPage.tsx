import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownToLine,
  BadgeCheck,
  Check,
  CheckCircle2,
  Play,
  Radio,
  Share2,
  UserCheck,
  UserPlus,
  UserX,
  Users
} from 'lucide-react';
import { ActiveView, Song } from '../types';
import { ARTISTS, SONGS, ALBUMS } from '../data/musicData';
import { usePlayer } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { TrackRow } from '../components/common/TrackRow';
import { MediaCard } from '../components/ui/MediaCard';
import { ArtistCard } from '../components/common/ArtistCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { formatPlays } from '../utils/formatters';
import { cn } from '../utils/cn';

interface ArtistPageProps {
  artistId: string;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
}

const heroButton =
  'inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-all shadow-sm';

export const ArtistPage: React.FC<ArtistPageProps> = ({
  artistId,
  onNavigate,
  onOpenAddToPlaylist
}) => {
  const { playTrack, startSmartRadio } = usePlayer();
  const {
    isArtistFollowed,
    toggleFollowArtist,
    openShareModal,
    downloadedSongIds,
    toggleDownloadSong
  } = useLibrary();

  const [isFollowBtnHovered, setIsFollowBtnHovered] = useState(false);

  const artist = ARTISTS.find(entry => entry.id === artistId) ?? ARTISTS[0];
  const isFollowed = isArtistFollowed(artist.id);

  const popularTracks = SONGS.filter(
    song => song.artistId === artist.id || artist.popularTrackIds.includes(song.id)
  );
  const artistAlbums = ALBUMS.filter(album => album.artistId === artist.id);
  const similarArtists = ARTISTS.filter(entry => artist.similarArtistIds.includes(entry.id));
  const allDownloaded =
    popularTracks.length > 0 && popularTracks.every(song => downloadedSongIds.includes(song.id));

  // Dynamic listeners reflecting active user follow
  const currentListeners = artist.monthlyListeners + (isFollowed ? 1 : 0);

  const share = () =>
    openShareModal({
      type: 'artist',
      id: artist.id,
      title: artist.name,
      subtitle: `${artist.genres.join(' · ')} · ${formatPlays(currentListeners)} monthly listeners`,
      artwork: artist.image,
      url: window.location.href
    });

  const toggleDownloadPopular = () => {
    popularTracks.forEach(song => {
      const isDownloaded = downloadedSongIds.includes(song.id);
      if (isDownloaded === allDownloaded) toggleDownloadSong(song.id);
    });
  };

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Header */}
      <section className="relative isolate flex min-h-[360px] items-end overflow-hidden rounded-3xl border border-line shadow-2xl sm:min-h-[420px]">
        <img
          src={artist.image}
          alt={artist.name}
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/10"
        />

        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/80">
            {artist.verified && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md shadow-xs">
                <BadgeCheck size={14} className="text-accent" />
                Verified Artist
              </span>
            )}
            <span className="rounded-full bg-black/40 backdrop-blur-md px-3 py-1 border border-white/15">
              {artist.genres.join(' · ')}
            </span>
          </div>

          <h1 className="text-serif mt-3 text-[42px] font-bold leading-none text-white sm:text-[60px] lg:text-[72px] drop-shadow-md">
            {artist.name}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 line-clamp-2">
            {artist.bio}
          </p>

          <div className="mt-2 flex items-center gap-2 text-xs font-medium text-white/75">
            <Users size={14} className="text-accent" />
            <span>{formatPlays(currentListeners)} monthly listeners</span>
            {isFollowed && (
              <span className="rounded-md bg-accent/20 px-2 py-0.5 text-[11px] font-semibold text-accent border border-accent/30">
                You follow this artist
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => popularTracks[0] && playTrack(popularTracks[0], popularTracks)}
              className={`${heroButton} bg-accent text-accent-contrast hover:brightness-110`}
            >
              <Play size={16} fill="currentColor" className="ml-0.5" />
              Play
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => popularTracks[0] && startSmartRadio(popularTracks[0])}
              className={`${heroButton} border border-white/25 bg-black/40 text-white backdrop-blur-md hover:bg-black/60`}
            >
              <Radio size={16} />
              Radio
            </motion.button>

            {/* Dynamic Follow Button with hover toggle state */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              onMouseEnter={() => setIsFollowBtnHovered(true)}
              onMouseLeave={() => setIsFollowBtnHovered(false)}
              onClick={() => toggleFollowArtist(artist.id)}
              aria-pressed={isFollowed}
              className={`${heroButton} border backdrop-blur-md ${
                isFollowed
                  ? isFollowBtnHovered
                    ? 'border-danger/50 bg-danger/20 text-danger'
                    : 'border-accent/50 bg-accent/20 text-accent'
                  : 'border-white/30 bg-black/40 text-white hover:bg-black/60'
              }`}
            >
              {isFollowed ? (
                isFollowBtnHovered ? (
                  <>
                    <UserX size={16} />
                    <span>Unfollow</span>
                  </>
                ) : (
                  <>
                    <UserCheck size={16} />
                    <span>Following</span>
                  </>
                )
              ) : (
                <>
                  <UserPlus size={16} />
                  <span>Follow</span>
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={toggleDownloadPopular}
              aria-pressed={allDownloaded}
              aria-label={allDownloaded ? 'Remove popular tracks download' : 'Download popular tracks'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60"
            >
              {allDownloaded ? <CheckCircle2 size={18} className="text-accent" /> : <ArrowDownToLine size={18} />}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={share}
              aria-label="Share artist"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60"
            >
              <Share2 size={17} />
            </motion.button>
          </div>
        </div>
      </section>

      {/* Popular Tracks */}
      <section className="space-y-4">
        <SectionHeader title="Popular tracks" subtitle="Most streamed across LYRA" />
        <div className="rounded-2xl border border-line bg-surface p-2">
          {popularTracks.map((song, index) => (
            <TrackRow
              key={song.id}
              song={song}
              index={index}
              playlistContext={popularTracks}
              onNavigate={onNavigate}
              onAddToPlaylistClick={onOpenAddToPlaylist}
            />
          ))}
        </div>
      </section>

      {/* Discography */}
      {artistAlbums.length > 0 && (
        <section className="space-y-4">
          <SectionHeader title="Discography" subtitle="Albums and extended plays" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {artistAlbums.map(album => {
              const tracks = SONGS.filter(song => song.albumId === album.id);
              return (
                <MediaCard
                  key={album.id}
                  title={album.title}
                  subtitle={album.year.toString()}
                  artwork={album.artwork}
                  meta={`${album.trackIds.length} tracks`}
                  onOpen={() => onNavigate('album', album.id)}
                  onPlay={() => tracks[0] && playTrack(tracks[0], tracks)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Biography */}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-faint">About the artist</p>
          <span className="text-xs text-muted">{formatPlays(currentListeners)} monthly listeners</span>
        </div>
        <h2 className="text-serif mt-2 text-[26px] font-bold leading-tight text-ink">{artist.name}</h2>
        <p className="mt-3 max-w-4xl text-sm leading-relaxed text-muted">{artist.bio}</p>
      </section>

      {/* Fans also like / Similar Artists using interactive ArtistCard */}
      {similarArtists.length > 0 && (
        <section className="space-y-4">
          <SectionHeader title="Fans also like" subtitle="Similar voices you can follow" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
            {similarArtists.map(similar => (
              <ArtistCard
                key={similar.id}
                artist={similar}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
