import React from 'react';
import {
  ArrowDownToLine,
  ArrowLeft,
  CheckCircle2,
  Heart,
  Play,
  Radio,
  Share2,
  Shuffle
} from 'lucide-react';
import { ActiveView, Song } from '../types';
import { ALBUMS, SONGS } from '../data/musicData';
import { usePlayer } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { TrackRow } from '../components/common/TrackRow';
import { Button, IconButton } from '../components/ui/Button';
import { formatDuration } from '../utils/formatters';

interface AlbumPageProps {
  albumId: string;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
}

export const AlbumPage: React.FC<AlbumPageProps> = ({
  albumId,
  onNavigate,
  onOpenAddToPlaylist
}) => {
  const { playTrack, toggleShuffle, startSmartRadio } = usePlayer();
  const { isAlbumSaved, toggleSaveAlbum, isAlbumDownloaded, toggleDownloadAlbum, openShareModal } =
    useLibrary();

  const album = ALBUMS.find(entry => entry.id === albumId) ?? ALBUMS[0];
  const albumSongs = SONGS.filter(song => song.albumId === album.id || album.trackIds.includes(song.id));
  const isSaved = isAlbumSaved(album.id);
  const isDownloaded = isAlbumDownloaded(album.id);
  const totalDuration = albumSongs.reduce((total, song) => total + song.duration, 0);

  const playAlbum = (shuffleMode = false) => {
    if (albumSongs.length === 0) return;
    if (shuffleMode) {
      toggleShuffle();
      playTrack(albumSongs[Math.floor(Math.random() * albumSongs.length)], albumSongs);
    } else {
      playTrack(albumSongs[0], albumSongs);
    }
  };

  const share = () =>
    openShareModal({
      type: 'album',
      id: album.id,
      title: album.title,
      subtitle: `${album.artistName} · ${album.year}`,
      artwork: album.artwork,
      url: window.location.href,
      genre: album.genre
    });

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="-ml-1 flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 text-xs font-medium text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={14} />
        Back
      </button>

      <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface">
        <img
          src={album.artwork}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-3xl"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/40" />

        <div className="relative flex flex-col gap-6 p-5 sm:p-7 md:flex-row md:items-end md:gap-8 lg:p-8">
          <div className="mx-auto w-40 shrink-0 sm:w-48 md:mx-0 md:w-52">
            <img
              src={album.artwork}
              alt={album.title}
              className="aspect-square w-full rounded-xl object-cover shadow-floating"
            />
          </div>

          <div className="min-w-0 flex-1 text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Album</p>
            <h1 className="text-serif mt-2 text-[30px] leading-[1.08] text-ink sm:text-[40px] lg:text-[46px]">
              {album.title}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted md:mx-0">
              {album.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-faint md:justify-start">
              <button
                type="button"
                onClick={() => onNavigate('artist', album.artistId)}
                className="font-medium text-ink hover:underline"
              >
                {album.artistName}
              </button>
              <span aria-hidden="true">·</span>
              <span>{album.year}</span>
              <span aria-hidden="true">·</span>
              <span>{album.genre}</span>
              <span aria-hidden="true">·</span>
              <span>
                {albumSongs.length} tracks, {formatDuration(totalDuration)}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <Button onClick={() => playAlbum()} disabled={albumSongs.length === 0}>
                <Play size={15} fill="currentColor" className="ml-0.5" />
                Play
              </Button>
              <IconButton
                label="Shuffle album"
                size="lg"
                className="border border-line bg-surface-2 hover:bg-surface-3"
                onClick={() => playAlbum(true)}
                disabled={albumSongs.length === 0}
              >
                <Shuffle size={16} />
              </IconButton>
              <IconButton
                label={isSaved ? 'Remove from library' : 'Save to library'}
                size="lg"
                active={isSaved}
                className="border border-line bg-surface-2 hover:bg-surface-3"
                aria-pressed={isSaved}
                onClick={() => toggleSaveAlbum(album.id)}
              >
                <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
              </IconButton>
              <IconButton
                label={isDownloaded ? 'Remove download' : 'Download album'}
                size="lg"
                active={isDownloaded}
                className="border border-line bg-surface-2 hover:bg-surface-3"
                aria-pressed={isDownloaded}
                onClick={() => toggleDownloadAlbum(album.id)}
              >
                {isDownloaded ? <CheckCircle2 size={16} /> : <ArrowDownToLine size={16} />}
              </IconButton>
              <IconButton
                label="Start radio from this album"
                size="lg"
                className="border border-line bg-surface-2 hover:bg-surface-3"
                onClick={() => albumSongs[0] && startSmartRadio(albumSongs[0])}
              >
                <Radio size={16} />
              </IconButton>
              <IconButton
                label="Share album"
                size="lg"
                className="border border-line bg-surface-2 hover:bg-surface-3"
                onClick={share}
              >
                <Share2 size={16} />
              </IconButton>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between px-2 pb-1 text-xs font-medium text-faint">
          <span>Tracklist</span>
          <span className="hidden sm:block">Duration</span>
        </div>

        <div className="rounded-xl border border-line bg-surface p-2">
          {albumSongs.map((song, index) => (
            <TrackRow
              key={song.id}
              song={song}
              index={index}
              playlistContext={albumSongs}
              showAlbum={false}
              onNavigate={onNavigate}
              onAddToPlaylistClick={onOpenAddToPlaylist}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
