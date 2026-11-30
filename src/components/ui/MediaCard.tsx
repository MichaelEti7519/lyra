import React from 'react';
import { Play } from 'lucide-react';
import { cn } from '../../utils/cn';

interface MediaCardProps {
  title: string;
  subtitle?: string;
  artwork?: string;
  meta?: string;
  round?: boolean;
  onOpen: () => void;
  onPlay?: () => void;
  playLabel?: string;
  className?: string;
}

/** Artwork-first card used for albums, playlists and artists across shelves. */
export const MediaCard: React.FC<MediaCardProps> = ({
  title,
  subtitle,
  artwork,
  meta,
  round = false,
  onOpen,
  onPlay,
  playLabel,
  className
}) => (
  <div
    className={cn(
      'group relative flex flex-col rounded-[14px] p-2 transition-all duration-300 hover:-translate-y-1 hover:bg-surface-2/75',
      className
    )}
  >
    <div
      className={cn(
        'relative aspect-square w-full overflow-hidden bg-surface-2 shadow-sm ring-1 ring-line/60',
        round ? 'rounded-full' : 'rounded-[12px]'
      )}
    >
      {artwork && (
        <img
          src={artwork}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      )}

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${title}`}
        className="absolute inset-0 rounded-[inherit]"
      />

      {onPlay && (
        <button
          type="button"
          onClick={onPlay}
          aria-label={playLabel ?? `Play ${title}`}
          className="absolute bottom-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas shadow-floating transition-all hover:scale-105 active:scale-95 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
        >
          <Play size={16} fill="currentColor" className="ml-0.5" />
        </button>
      )}
    </div>

    <button type="button" onClick={onOpen} className="mt-3 block w-full text-left">
      <span className="block truncate text-sm font-semibold text-ink">{title}</span>
      {subtitle && <span className="mt-0.5 block truncate text-[13px] text-muted">{subtitle}</span>}
      {meta && <span className="mt-1 block truncate text-xs text-faint">{meta}</span>}
    </button>
  </div>
);
