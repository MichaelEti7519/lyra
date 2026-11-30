import React, { useState } from 'react';
import { motion } from 'motion/react';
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
  const [isHovered, setIsHovered] = useState(false);
  const [isBtnHovered, setIsBtnHovered] = useState(false);

  const isFollowed = isArtistFollowed(artist.id);

  const handlePlayArtist = (e: React.MouseEvent) => {
    e.stopPropagation();
    const artistSongs = SONGS.filter(
      s => s.artistId === artist.id || artist.popularTrackIds.includes(s.id)
    );
    if (artistSongs.length > 0) {
      playTrack(artistSongs[0], artistSongs);
    }
  };

  const handleFollowToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFollowArtist(artist.id);
  };

  if (variant === 'compact') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onNavigate('artist', artist.id)}
        onKeyDown={e => e.key === 'Enter' && onNavigate('artist', artist.id)}
        className={cn(
          'group flex items-center justify-between gap-3 rounded-xl border border-line/60 bg-surface/50 p-2.5 transition-all hover:bg-surface-2 hover:border-line-strong cursor-pointer',
          className
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
            <img
              src={artist.image}
              alt={artist.name}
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
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleFollowToggle}
          aria-label={isFollowed ? `Unfollow ${artist.name}` : `Follow ${artist.name}`}
          className={cn(
            'shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all',
            isFollowed
              ? 'border border-accent/30 bg-accent/15 text-accent hover:bg-danger/10 hover:border-danger/30 hover:text-danger'
              : 'border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2'
          )}
        >
          {isFollowed ? <Check size={12} /> : <UserPlus size={12} />}
          <span>{isFollowed ? 'Following' : 'Follow'}</span>
        </motion.button>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onNavigate('artist', artist.id)}
      onKeyDown={e => e.key === 'Enter' && onNavigate('artist', artist.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'group relative flex flex-col justify-between rounded-2xl border border-line/60 bg-surface/50 p-4 transition-all duration-300 hover:border-line-strong hover:bg-surface-2 hover:shadow-lg cursor-pointer',
        className
      )}
    >
      {/* Top Section: Avatar & Play Button */}
      <div className="relative aspect-square w-full overflow-hidden rounded-full bg-surface-2 shadow-inner">
        <img
          src={artist.image}
          alt={artist.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {artist.verified && (
          <div
            title="Verified Artist"
            className="absolute top-2 right-2 rounded-full bg-black/60 p-1 backdrop-blur-md shadow-xs text-accent"
          >
            <BadgeCheck size={15} />
          </div>
        )}

        {/* Hover Floating Play Button */}
        <motion.button
          type="button"
          onClick={handlePlayArtist}
          aria-label={`Play hits by ${artist.name}`}
          initial={{ opacity: 0, scale: 0.8, y: 8 }}
          animate={{
            opacity: isHovered ? 1 : 0,
            scale: isHovered ? 1 : 0.8,
            y: isHovered ? 0 : 8
          }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-2 right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-contrast shadow-floating hover:scale-105 active:scale-95"
        >
          <Play size={18} fill="currentColor" className="ml-0.5" />
        </motion.button>
      </div>

      {/* Details Section */}
      <div className="mt-3.5 flex flex-col items-center text-center">
        <div className="flex items-center justify-center gap-1.5 w-full">
          <span className="truncate text-sm font-bold text-ink group-hover:text-accent transition-colors">
            {artist.name}
          </span>
          {artist.verified && <BadgeCheck size={14} className="text-accent shrink-0" />}
        </div>

        <p className="mt-0.5 line-clamp-1 text-xs text-muted w-full">
          {artist.genres.slice(0, 2).join(' · ')}
        </p>

        <p className="mt-1 text-[11px] font-medium text-faint">
          {formatPlays(artist.monthlyListeners)} monthly listeners
        </p>
      </div>

      {/* Follow Button */}
      <div className="mt-3.5 flex items-center justify-center pt-2 border-t border-line/40">
        <motion.button
          type="button"
          onClick={handleFollowToggle}
          onMouseEnter={() => setIsBtnHovered(true)}
          onMouseLeave={() => setIsBtnHovered(false)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          aria-label={isFollowed ? `Unfollow ${artist.name}` : `Follow ${artist.name}`}
          className={cn(
            'flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-all shadow-xs',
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
        </motion.button>
      </div>
    </div>
  );
};
