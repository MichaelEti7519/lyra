import React, { useState } from 'react';
import { BadgeCheck, Check, Play, UserCheck, UserPlus, UserX } from 'lucide-react';
import { Artist, ActiveView } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { SONGS } from '../../data/musicData';
import { formatPlays } from '../../utils/formatters';
import { cn } from '../../utils/cn';

interface ArtistCardProps {
  artist: Artist;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  className?: string;
  variant?: 'grid' | 'compact' | 'row';
}

export const ArtistCard: React.FC<ArtistCardProps> = ({
  artist,
  onNavigate,
  className,
  variant = 'grid'
}) => {
  const { isArtistFollowed, toggleFollowArtist } = useLibrary();
  const { playTrack } = usePlayer();
  const [isBtnHovered, setIsBtnHovered] = useState(false);

  const isFollowed = isArtistFollowed(artist.id);

  const handlePlayArtist = () => {
    const artistSongs = SONGS.filter(
      s => s.artistId === artist.id || artist.popularTrackIds.includes(s.id)
    );
    if (artistSongs.length > 0) {
      playTrack(artistSongs[0], artistSongs);
    }
  };

  const handleFollowToggle = () => toggleFollowArtist(artist.id);

  if (variant === 'compact') {
    return (
      <article
        className={cn(
          'group flex items-center justify-between gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-2',
          className
        )}
      >
        <button
          type="button"
          onClick={() => onNavigate('artist', artist.id)}
          aria-label={`View ${artist.name}`}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
            <img
              src={artist.image}
              alt=""
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="truncate text-xs font-semibold text-ink group-hover:text-accent transition-colors">
                {artist.name}
              </span>
              {artist.verified && <BadgeCheck size={12} className="text-accent shrink-0" />}
            </div>
            <span className="block truncate text-[11px] text-faint">
              {formatPlays(artist.monthlyListeners)} listeners
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={handleFollowToggle}
          aria-label={isFollowed ? `Unfollow ${artist.name}` : `Follow ${artist.name}`}
          aria-pressed={isFollowed}
          className={cn(
            'shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all',
            isFollowed
              ? 'border border-accent/30 bg-accent/15 text-accent hover:bg-danger/10 hover:border-danger/30 hover:text-danger'
              : 'border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2'
          )}
        >
          {isFollowed ? <Check size={12} /> : <UserPlus size={12} />}
          <span>{isFollowed ? 'Following' : 'Follow'}</span>
        </button>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group flex flex-col rounded-xl p-3 transition-colors duration-200 hover:bg-surface-2/70',
        className
      )}
    >
      <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-full bg-surface-2">
        <button
          type="button"
          onClick={() => onNavigate('artist', artist.id)}
          aria-label={`View ${artist.name}`}
          className="absolute inset-0 w-full rounded-full focus-visible:outline-offset-4"
        >
          <img
            src={artist.image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          {artist.verified && (
            <span
              aria-label="Verified artist"
              className="absolute right-2 top-2 rounded-full bg-black/65 p-1 text-white"
            >
              <BadgeCheck size={15} />
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={handlePlayArtist}
          aria-label={`Play hits by ${artist.name}`}
          className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas transition-colors hover:bg-accent hover:text-accent-contrast active:scale-95 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Play size={16} fill="currentColor" className="ml-0.5" />
        </button>
      </div>

      <div className="mt-3 flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-1.5 w-full">
          <button
            type="button"
            onClick={() => onNavigate('artist', artist.id)}
            className="truncate text-sm font-semibold text-ink transition-colors hover:text-accent"
          >
            {artist.name}
          </button>
          {artist.verified && <BadgeCheck size={14} className="text-accent shrink-0" />}
        </div>

        <p className="mt-0.5 line-clamp-1 text-xs text-muted w-full">
          {artist.genres.slice(0, 2).join(' · ')}
        </p>

        <p className="mt-1 text-[11px] font-medium text-faint">
          {formatPlays(artist.monthlyListeners)} monthly listeners
        </p>
      </div>

      <div className="mt-3 flex items-center justify-center">
        <button
          type="button"
          onClick={handleFollowToggle}
          onMouseEnter={() => setIsBtnHovered(true)}
          onMouseLeave={() => setIsBtnHovered(false)}
          aria-label={isFollowed ? `Unfollow ${artist.name}` : `Follow ${artist.name}`}
          aria-pressed={isFollowed}
          className={cn(
            'flex w-full items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold transition-colors',
            isFollowed
              ? isBtnHovered
                ? 'border border-danger/40 bg-danger/15 text-danger'
                : 'border border-accent/40 bg-accent/15 text-accent'
              : 'border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2'
          )}
        >
          {isFollowed ? (
            isBtnHovered ? (
              <>
                <UserX size={13} />
                <span>Unfollow</span>
              </>
            ) : (
              <>
                <UserCheck size={13} />
                <span>Following</span>
              </>
            )
          ) : (
            <>
              <UserPlus size={13} />
              <span>Follow</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
