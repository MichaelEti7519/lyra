import React from 'react';
import { motion } from 'motion/react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { DeckMode } from '../../types';
import { cn } from '../../utils/cn';

interface RetroDeckProps {
  artwork: string;
  title: string;
  artistName: string;
  isPlaying: boolean;
  mode: DeckMode;
  className?: string;
}

/** A restrained turntable illustration with a slow, playback-linked record spin. */
const VinylDeck: React.FC<{ artwork: string; isPlaying: boolean }> = ({ artwork, isPlaying }) => (
  <div className="relative mx-auto flex aspect-square w-full max-w-[320px] items-center justify-center">
    <div className="absolute inset-[3%] rounded-[22px] border border-white/10 bg-[#282a2d] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_34px_rgba(0,0,0,0.24)]" />
    <div className="absolute inset-[10%] rounded-full border-[7px] border-[#3b3d41] bg-[#151619] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" />
    <div className={cn(
      'relative aspect-square w-[72%] rounded-full border border-white/[0.08] bg-[#101113] shadow-[0_6px_18px_rgba(0,0,0,0.36)]',
      isPlaying && 'lyra-vinyl-spin'
    )}>
      {[7, 13, 20, 28, 37, 47, 58, 70, 82].map(inset => (
        <span
          key={inset}
          aria-hidden="true"
          className="absolute rounded-full border border-white/[0.07]"
          style={{ inset: `${inset / 2}%` }}
        />
      ))}
      <div className="absolute inset-[31%] overflow-hidden rounded-full border-[3px] border-[#27292d]">
        <img src={artwork} alt="" className="h-full w-full object-cover" />
      </div>
      <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d6d7da] bg-[#5c5e62]" />
    </div>
    <div
      className="absolute right-[17%] top-[16%] h-[48%] w-[3px] origin-top rounded-full bg-[#aeb1b6] shadow-sm transition-transform duration-500 ease-out"
      style={{ transform: `rotate(${isPlaying ? 25 : 8}deg)` }}
      aria-hidden="true"
    >
      <span className="absolute -left-[4px] -top-[5px] h-[11px] w-[11px] rounded-full border border-[#85888d] bg-[#4b4d51]" />
      <span className="absolute -bottom-[3px] -left-[2px] h-2 w-[7px] rounded-sm bg-[#c4c6ca]" />
    </div>
  </div>
);

/** Cassette tape with turning reels */
const CassetteDeck: React.FC<{ artwork: string; isPlaying: boolean; title: string; artistName: string }> = ({
  artwork, isPlaying, title, artistName
}) => {
  const reelAnim = isPlaying ? { rotate: 360 } : { rotate: 0 };
  const reelTransition = { repeat: Infinity, duration: 2.4, ease: 'linear' as const };

  return (
    <div className="mx-auto w-full max-w-[340px]">
      {/* Cassette shell */}
      <div
        className="relative rounded-2xl border border-line shadow-2xl overflow-hidden p-5 pb-8"
        style={{ background: 'linear-gradient(135deg, #1e1e28 0%, #14141e 100%)', aspectRatio: '10/7' }}
      >
        {/* Label area */}
        <div
          className="absolute inset-x-8 top-4 rounded-xl overflow-hidden border border-white/10 shadow-inner"
          style={{ bottom: '45%' }}
        >
          <img src={artwork} alt="" className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center p-2">
            <span className="text-[11px] font-bold text-white truncate text-center w-full">{title}</span>
            <span className="text-[9px] text-white/70 truncate">{artistName}</span>
          </div>
        </div>

        {/* Tape window */}
        <div
          className="absolute inset-x-6 bottom-6 rounded-xl border border-white/10 bg-black/50 overflow-hidden"
          style={{ top: '52%' }}
        >
          {/* Left reel */}
          <motion.div
            animate={reelAnim}
            transition={reelTransition}
            className="absolute left-[20%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-white/30"
            style={{ background: 'conic-gradient(#444 0deg, #222 60deg, #444 120deg, #222 180deg, #444 240deg, #222 300deg, #444 360deg)' }}
          >
            <div className="absolute inset-[30%] rounded-full bg-black border border-white/20" />
          </motion.div>

          {/* Tape path */}
          <div className="absolute inset-x-[28%] top-1/2 -translate-y-px h-px bg-white/20" />

          {/* Right reel */}
          <motion.div
            animate={reelAnim}
            transition={reelTransition}
            className="absolute left-[80%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-white/30"
            style={{ background: 'conic-gradient(#555 0deg, #333 60deg, #555 120deg, #333 180deg, #555 240deg, #333 300deg, #555 360deg)' }}
          >
            <div className="absolute inset-[30%] rounded-full bg-black border border-white/20" />
          </motion.div>
        </div>

        {/* Screw holes */}
        {[{ t: '8%', l: '6%' }, { t: '8%', r: '6%' }, { b: '8%', l: '6%' }, { b: '8%', r: '6%' }].map((pos, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-full border border-white/15"
            style={{ ...pos, background: 'radial-gradient(circle, #444, #222)' }}
          />
        ))}
      </div>
    </div>
  );
};

/** A jewel case and satin-finish disc with a restrained cool-toned sheen. */
const CDDeck: React.FC<{ artwork: string; isPlaying: boolean }> = ({ artwork, isPlaying }) => (
  <div className="relative mx-auto aspect-square w-full max-w-[280px] rounded-[18px] border border-white/20 bg-[#25282d] p-[7%] shadow-[0_16px_34px_rgba(0,0,0,0.28)]">
    <div className={cn(
      'relative aspect-square w-full rounded-full border border-white/35 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]',
      isPlaying && 'lyra-cd-spin'
    )} style={{
      background: 'conic-gradient(from 20deg, #cbd2d6, #a9bac0, #e1ded4, #aab9c1, #d8dfe1, #b6b9c1, #d6d3c8, #cbd2d6)'
    }}>
      {[7, 14, 22, 31, 41, 52, 64, 77].map(inset => (
        <span
          key={inset}
          aria-hidden="true"
          className="absolute rounded-full border border-white/20"
          style={{ inset: `${inset / 2}%` }}
        />
      ))}
      <div className="absolute inset-[31%] overflow-hidden rounded-full border-[3px] border-white/70">
        <img src={artwork} alt="" className="h-full w-full object-cover" />
      </div>
      <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#737a80] bg-[#dfe3e4]" />
    </div>
    <span className="pointer-events-none absolute inset-[3%] rounded-[15px] border border-white/15" aria-hidden="true" />
    <span className="absolute bottom-[8%] left-[3%] top-[8%] w-[2px] bg-white/10" aria-hidden="true" />
  </div>
);

const WINAMP_LEVELS = [28, 54, 38, 72, 46, 84, 34, 62, 42, 76, 50, 90, 36, 68, 44, 58];

/** A compact, restrained take on a classic desktop music player. */
const WinampDeck: React.FC<{ artwork: string; isPlaying: boolean; title: string; artistName: string }> = ({
  artwork, isPlaying, title, artistName
}) => (
  <div
    aria-hidden="true"
    className="mx-auto w-full max-w-[320px] overflow-hidden rounded-xl border border-[#45474c] bg-[#1c1d21] font-mono text-[#d9d8d1] shadow-[0_12px_28px_rgba(0,0,0,0.28)]"
  >
    <div className="flex h-7 items-center justify-between border-b border-white/[0.08] bg-[#28292e] px-2.5">
      <span className="text-[8px] font-semibold tracking-[0.18em] text-[#c5c3b9]">LYRA / CLASSIC</span>
      <span className="text-[8px] tracking-wider text-[#85858a]">PLAYER 01</span>
    </div>

    <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-2.5 p-2.5">
      <img src={artwork} alt="" className="h-12 w-12 rounded-md border border-white/10 object-cover" />
      <div className="min-w-0 self-center">
        <p className="truncate text-[10px] font-semibold text-[#f0eee6]">{title}</p>
        <p className="mt-0.5 truncate text-[9px] text-[#a6a49c]">{artistName}</p>
        <p className="mt-1.5 text-[7px] uppercase tracking-[0.16em] text-[#8f9b72]">
          {isPlaying ? 'Now playing' : 'On pause'}
        </p>
      </div>
    </div>

    <div className="mx-2.5 flex h-9 items-end gap-[3px] border-y border-white/[0.08] bg-black/20 px-2 pb-1 pt-1.5">
      {WINAMP_LEVELS.map((level, index) => (
        <span
          key={index}
          className={cn(
            'h-full flex-1 origin-bottom rounded-t-[1px] bg-[#a4b77a]/80',
            isPlaying && 'lyra-eq-bar'
          )}
          style={{ transform: `scaleY(${level / 100})`, animationDelay: `${index * 65}ms` }}
        />
      ))}
    </div>

    <div className="flex items-center justify-between px-2.5 py-2">
      <span className="text-[8px] tabular-nums text-[#a6a49c]">01:24 <span className="text-[#686970]">/ 03:42</span></span>
      <span className="flex items-center gap-1.5 text-[#d1d0c9]">
        <SkipBack size={12} strokeWidth={1.8} />
        <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-[#f0eee6]">
          {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
        </span>
        <SkipForward size={12} strokeWidth={1.8} />
      </span>
    </div>

    <div className="h-[3px] bg-black/30">
      <div className="h-full w-[38%] bg-[#a4b77a]" />
    </div>
  </div>
);

export const RetroDeck: React.FC<RetroDeckProps> = ({
  artwork, title, artistName, isPlaying, mode, className
}) => {
  if (mode === 'vinyl') return (
    <div className={cn('w-full', className)}>
      <VinylDeck artwork={artwork} isPlaying={isPlaying} />
    </div>
  );
  if (mode === 'cassette') return (
    <div className={cn('w-full', className)}>
      <CassetteDeck artwork={artwork} isPlaying={isPlaying} title={title} artistName={artistName} />
    </div>
  );
  if (mode === 'cd') return (
    <div className={cn('w-full', className)}>
      <CDDeck artwork={artwork} isPlaying={isPlaying} />
    </div>
  );
  if (mode === 'winamp') return (
    <div className={cn('w-full', className)}>
      <WinampDeck artwork={artwork} isPlaying={isPlaying} title={title} artistName={artistName} />
    </div>
  );
  // 'modern' – standard artwork
  return (
    <div className={cn('relative aspect-square overflow-hidden rounded-2xl bg-surface-2 shadow-floating', className)}>
      <img src={artwork} alt={`${title} artwork`} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
    </div>
  );
};
