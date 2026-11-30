import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimation } from 'motion/react';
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

/** Spinning vinyl record */
const VinylDeck: React.FC<{ artwork: string; isPlaying: boolean }> = ({ artwork, isPlaying }) => {
  const controls = useAnimation();
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (isPlaying) {
      const spin = (ts: number) => {
        const dt = ts - lastRef.current;
        lastRef.current = ts;
        angleRef.current = (angleRef.current + dt * 0.033) % 360; // ~2 rpm
        controls.set({ rotate: angleRef.current });
        rafRef.current = requestAnimationFrame(spin);
      };
      rafRef.current = requestAnimationFrame(ts => { lastRef.current = ts; spin(ts); });
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, controls]);

  return (
    <div className="relative mx-auto flex items-center justify-center w-full max-w-[320px] aspect-square">
      {/* Platter glow */}
      <div className="absolute inset-0 rounded-full bg-radial from-accent/20 via-transparent to-transparent blur-xl" />

      {/* Vinyl record */}
      <motion.div
        animate={controls}
        className="relative w-full h-full rounded-full"
        style={{ background: 'radial-gradient(circle at 50%, #1a1a1f 0%, #0d0d12 60%, #1a1a1f 100%)' }}
      >
        {/* Grooves */}
        {[0.3, 0.42, 0.52, 0.62, 0.72, 0.82, 0.92].map(r => (
          <div
            key={r}
            className="absolute rounded-full border border-white/[0.03]"
            style={{
              inset: `${(1 - r) * 50}%`,
            }}
          />
        ))}

        {/* Label area */}
        <div
          className="absolute inset-[30%] rounded-full overflow-hidden border-4 border-black/40 shadow-inner"
        >
          <img src={artwork} alt="" className="w-full h-full object-cover" />
          {/* Center hole */}
          <div className="absolute inset-[42%] rounded-full bg-black border border-white/10" />
        </div>

        {/* Specular sheen */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'conic-gradient(from 0deg, transparent 20%, rgba(255,255,255,0.03) 50%, transparent 70%)'
          }}
        />
      </motion.div>

      {/* Tonearm */}
      <div
        className="absolute top-[8%] right-[10%] w-1 h-[46%] origin-top rounded-full"
        style={{
          background: 'linear-gradient(to bottom, #888, #555)',
          transform: isPlaying ? 'rotate(28deg)' : 'rotate(10deg)',
          transition: 'transform 1.2s ease-in-out',
        }}
      >
        <div className="absolute bottom-0 left-1/2 w-3 h-3 -translate-x-1/2 rounded-full bg-accent/70" />
      </div>
    </div>
  );
};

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

/** CD Jewel case */
const CDDeck: React.FC<{ artwork: string; isPlaying: boolean }> = ({ artwork, isPlaying }) => {
  const controls = useAnimation();
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (isPlaying) {
      const spin = (ts: number) => {
        const dt = ts - lastRef.current;
        lastRef.current = ts;
        angleRef.current = (angleRef.current + dt * 0.12) % 360;
        controls.set({ rotate: angleRef.current });
        rafRef.current = requestAnimationFrame(spin);
      };
      rafRef.current = requestAnimationFrame(ts => { lastRef.current = ts; spin(ts); });
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, controls]);

  return (
    <div className="relative mx-auto flex items-center justify-center w-full max-w-[280px] aspect-square">
      {/* Rainbow iridescent glow */}
      {isPlaying && (
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3], scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute inset-0 rounded-full blur-2xl"
          style={{ background: 'conic-gradient(red, orange, yellow, green, blue, violet, red)' }}
        />
      )}

      {/* CD disc */}
      <motion.div
        animate={controls}
        className="relative w-full h-full rounded-full"
        style={{
          background: 'conic-gradient(from 0deg, hsl(0,80%,55%), hsl(60,80%,55%), hsl(120,80%,55%), hsl(180,80%,55%), hsl(240,80%,55%), hsl(300,80%,55%), hsl(360,80%,55%))',
          opacity: 0.9
        }}
      >
        {/* Metallic overlay */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: 'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.4) 0%, transparent 60%)' }}
        />

        {/* Artwork center */}
        <div className="absolute inset-[22%] rounded-full overflow-hidden border-2 border-white/30">
          <img src={artwork} alt="" className="w-full h-full object-cover" />
        </div>

        {/* Center hole */}
        <div className="absolute inset-[42%] rounded-full bg-white/10 border border-white/40" />
      </motion.div>
    </div>
  );
};

/** Retro Winamp-style skin */
const WinampDeck: React.FC<{ artwork: string; isPlaying: boolean; title: string; artistName: string }> = ({
  artwork, isPlaying, title, artistName
}) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => setTick(t => t + 1), 100);
    return () => clearInterval(id);
  }, [isPlaying]);

  const fakeEq = Array.from({ length: 18 }, (_, i) =>
    isPlaying ? Math.sin(tick * 0.4 + i * 0.7) * 0.4 + 0.5 + Math.random() * 0.2 : 0.1
  );

  return (
    <div
      className="mx-auto w-full max-w-[320px] rounded border-2 border-lime-500/40 overflow-hidden font-mono text-lime-400 text-xs"
      style={{ background: '#000814', boxShadow: '0 0 20px rgba(0,255,0,0.1)' }}
    >
      {/* Title bar */}
      <div className="flex items-center justify-between bg-lime-900/40 px-2 py-1 border-b border-lime-500/30">
        <span className="text-[9px] tracking-[0.3em] text-lime-500">LYRA PLAYER v2.0</span>
        <div className="flex gap-1">
          {['_','□','×'].map(c => (
            <button key={c} className="w-4 h-3 bg-lime-900/60 border border-lime-700/50 text-lime-400 text-[8px] leading-none flex items-center justify-center hover:bg-lime-800/60">
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main display */}
      <div className="flex gap-2 p-2">
        <div className="w-16 h-16 shrink-0 border border-lime-700/40 overflow-hidden">
          <img src={artwork} alt="" className="w-full h-full object-cover opacity-90" style={{ filter: 'saturate(0.7) contrast(1.2)' }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-lime-300 text-[9px] truncate tracking-wider">{title}</div>
          <div className="text-lime-600 text-[8px] truncate">{artistName}</div>
          <div className="mt-1 flex gap-0.5 items-end h-5">
            {fakeEq.map((v, i) => (
              <div
                key={i}
                className="w-1 bg-lime-500 rounded-sm transition-all duration-75"
                style={{ height: `${v * 100}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1 px-2 pb-2">
        {['◄◄','►◄','■','►','►►'].map(c => (
          <button
            key={c}
            className="flex-1 text-[10px] text-lime-400 bg-lime-900/40 border border-lime-700/40 hover:bg-lime-800/60 py-0.5 rounded-sm"
          >
            {c}
          </button>
        ))}
      </div>

      {/* Volume/EQ bars */}
      <div className="px-2 pb-2 space-y-1">
        <div className="flex items-center gap-1">
          <span className="text-[8px] text-lime-700 w-5">VOL</span>
          <div className="flex-1 h-1 bg-black/50 rounded-full overflow-hidden border border-lime-900/60">
            <div className="h-full bg-lime-500 rounded-full" style={{ width: '75%' }} />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[8px] text-lime-700 w-5">EQ</span>
          <div className="flex-1 h-1 bg-black/50 rounded-full overflow-hidden border border-lime-900/60">
            <div className="h-full bg-lime-500/60 rounded-full" style={{ width: '50%' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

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
