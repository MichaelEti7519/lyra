import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Disc3, Radio } from 'lucide-react';
import type { DeckMode, Song, VisualizerMode } from '../../types';
import { LiveVisualizer } from './LiveVisualizer';
import { formatDuration } from '../../utils/formatters';
import { cn } from '../../utils/cn';

interface RetroDeckProps {
  artwork: string;
  title: string;
  artistName: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  queue: Song[];
  visualizerMode: VisualizerMode;
  mode: DeckMode;
  className?: string;
}

interface DeckArtworkProps {
  artwork: string;
  title: string;
}

const AlbumLabel: React.FC<DeckArtworkProps> = ({ artwork, title }) => (
  <div className="relative h-full w-full overflow-hidden rounded-full bg-surface-3">
    <img src={artwork} alt={`${title} album label`} className="h-full w-full object-cover" />
    <span className="absolute inset-0 rounded-full border border-white/30" aria-hidden="true" />
  </div>
);

const ModernDeck: React.FC<DeckArtworkProps> = ({ artwork, title }) => (
  <div className="relative aspect-square w-full overflow-hidden rounded-[26px] border border-white/10 bg-[#15131a] p-[4%] shadow-[0_28px_70px_rgba(0,0,0,0.38)]">
    <div className="relative h-full overflow-hidden rounded-[20px] bg-[#211e27]">
      <img
        src={artwork}
        alt={`${title} artwork`}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent px-4 py-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">LYRA</span>
        <span className="rounded-full border border-white/20 bg-black/20 px-2.5 py-1 text-[9px] uppercase tracking-[0.12em] text-white/75 backdrop-blur">
          Album art
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/30 to-transparent" />
    </div>
  </div>
);

const VinylDeck: React.FC<DeckArtworkProps & { isPlaying: boolean; progress: number }> = ({
  artwork,
  title,
  isPlaying,
  progress
}) => {
  const reduceMotion = useReducedMotion();
  const spins = isPlaying && !reduceMotion;

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[28px] border border-[#d4c8ad]/15 bg-[#22211f] p-[4%] shadow-[0_28px_70px_rgba(0,0,0,0.4)]">
      <div className="absolute inset-[3%] rounded-[23px] border border-white/[0.08] bg-[linear-gradient(145deg,#393832_0%,#242320_50%,#1d1c1b_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-10px_24px_rgba(0,0,0,0.25)]" />
      <div className="absolute inset-[9%] rounded-full border-[9px] border-[#373633] bg-[#171716] shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_0_0_2px_rgba(255,255,255,0.05)] sm:border-[12px]" />

      <motion.div
        animate={{ rotate: spins ? 360 : progress * 360 }}
        transition={
          spins
            ? { duration: 12, repeat: Infinity, ease: 'linear' }
            : { duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }
        }
        className="absolute inset-[16%] rounded-full border border-white/10 bg-[#0d0e0f] shadow-[0_8px_26px_rgba(0,0,0,0.5)]"
        aria-label={isPlaying ? 'Vinyl record rotating' : 'Vinyl record paused'}
        role="img"
      >
        {[8, 13, 19, 26, 34, 43, 53, 64, 76, 88].map(inset => (
          <span
            key={inset}
            aria-hidden="true"
            className="absolute rounded-full border border-white/[0.075]"
            style={{ inset: `${inset / 2}%` }}
          />
        ))}
        <div className="absolute inset-[31%] rounded-full border-[3px] border-[#2b2b29]">
          <AlbumLabel artwork={artwork} title={title} />
        </div>
        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ded7c9] bg-[#77746d]" />
        <span className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.14),transparent_35%)]" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={{ rotate: isPlaying ? 25 : -5 }}
        transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
        className="absolute right-[18%] top-[13%] h-[51%] w-[4px] origin-[50%_8%] rounded-full bg-[#c4b99e] shadow-[0_1px_7px_rgba(0,0,0,0.7)]"
      >
        <span className="absolute -left-[6px] -top-1 h-3.5 w-3.5 rounded-full border border-[#807965] bg-[#d1c6ad]" />
        <span className="absolute -bottom-1 -left-[2px] h-3 w-2 rounded-sm bg-[#ded6c4]" />
      </motion.div>

      <div className="absolute bottom-[5%] left-[8%] flex items-center gap-2 text-[9px] uppercase tracking-[0.16em] text-[#c8bea9]/65">
        <Disc3 size={12} aria-hidden="true" />
        Direct drive
      </div>
      <span className="absolute bottom-[5%] right-[8%] font-mono text-[9px] tabular-nums text-[#c8bea9]/65">
        {Math.round(progress * 100)}%
      </span>
    </div>
  );
};

const CassetteReel: React.FC<{ isPlaying: boolean; progress: number; side: 'left' | 'right' }> = ({
  isPlaying,
  progress,
  side
}) => {
  const reduceMotion = useReducedMotion();
  const spins = isPlaying && !reduceMotion;
  const initialAngle = progress * 260;

  return (
    <motion.div
      animate={{ rotate: spins ? initialAngle + 360 : initialAngle }}
      transition={
        spins
          ? { duration: side === 'left' ? 3.2 : 2.8, repeat: Infinity, ease: 'linear' }
          : { duration: reduceMotion ? 0 : 0.25 }
      }
      className="relative h-[clamp(38px,9vw,66px)] w-[clamp(38px,9vw,66px)] rounded-full border-[5px] border-[#777a7b] bg-[conic-gradient(#2c3032_0deg,#95999a_42deg,#343739_84deg,#aeb2b1_126deg,#303435_168deg,#9a9e9d_210deg,#343738_252deg,#b3b6b4_294deg,#303435_336deg,#777a7b_360deg)] shadow-[inset_0_0_0_2px_rgba(0,0,0,0.7),0_2px_5px_rgba(0,0,0,0.55)]"
      role="img"
      aria-label={`${side} cassette reel ${isPlaying ? 'turning' : 'stopped'}`}
    >
      <span className="absolute inset-[24%] rounded-full border border-black/60 bg-[#25282a]" />
      <span className="absolute inset-[34%] rounded-full border border-white/20 bg-[#0c0e0f]" />
      {[0, 90, 180, 270].map(degree => (
        <span
          key={degree}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[28%] w-[8%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c2c6c5]/80"
          style={{ transform: `translate(-50%, -50%) rotate(${degree}deg) translateY(-78%)` }}
        />
      ))}
    </motion.div>
  );
};

const CassetteDeck: React.FC<{
  artwork: string;
  title: string;
  artistName: string;
  isPlaying: boolean;
  currentTime: number;
  progress: number;
}> = ({ artwork, title, artistName, isPlaying, currentTime, progress }) => (
  <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-[28px] border border-[#c7c0a3]/15 bg-[#181a1b] p-[4%] shadow-[0_28px_70px_rgba(0,0,0,0.4)]">
    <div className="relative aspect-[10/7] w-full max-w-[520px] overflow-hidden rounded-[18px] border border-[#8e9291] bg-[linear-gradient(145deg,#d9d8cd_0%,#aaa99e_17%,#696c6d_18%,#333739_100%)] p-[3.5%] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),inset_0_-7px_12px_rgba(0,0,0,0.42),0_8px_22px_rgba(0,0,0,0.55)]">
      <div className="pointer-events-none absolute inset-[1.4%] rounded-[15px] border border-black/45" />

      <div className="absolute left-[8%] right-[8%] top-[9%] flex h-[23%] items-center gap-3 overflow-hidden rounded-md border border-black/35 bg-[#d5cfb5] px-3 shadow-[inset_0_1px_5px_rgba(0,0,0,0.2)]">
        <img src={artwork} alt="" className="h-[80%] aspect-square rounded-sm object-cover shadow-sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[clamp(9px,1.3vw,13px)] font-bold uppercase tracking-[0.12em] text-[#252725]">
            {title}
          </p>
          <p className="mt-0.5 truncate text-[clamp(8px,1vw,10px)] text-[#4c4d48]">{artistName}</p>
          <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.18em] text-[#737365]">LYRA · SIDE A</p>
        </div>
        <div className="hidden shrink-0 border-l border-black/15 pl-3 font-mono text-[8px] uppercase tracking-[0.12em] text-[#5b5b51] sm:block">
          Chrome<br />Type II
        </div>
      </div>

      <div className="absolute bottom-[14%] left-[7%] right-[7%] top-[39%] overflow-hidden rounded-[10px] border-[5px] border-[#222527] bg-[#101213] shadow-[inset_0_2px_12px_rgba(0,0,0,0.85)]">
        <div className="absolute inset-x-[16%] top-1/2 h-[3px] -translate-y-1/2 bg-[#b9b08c]/60" />
        <div
          className="absolute left-[28%] top-1/2 h-[2px] -translate-y-1/2 bg-[#e6d9a8] transition-[width] duration-700"
          style={{ width: `${Math.max(4, progress * 44)}%` }}
        />
        <div className="absolute inset-x-[6%] top-[7%] h-px bg-white/15" />
        <div className="absolute inset-x-[6%] bottom-[7%] h-px bg-white/10" />
        <div className="absolute left-[7%] top-1/2 -translate-y-1/2">
          <CassetteReel isPlaying={isPlaying} progress={progress} side="left" />
        </div>
        <div className="absolute right-[7%] top-1/2 -translate-y-1/2">
          <CassetteReel isPlaying={isPlaying} progress={progress} side="right" />
        </div>
        <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#777a76] bg-[#26292a]" />
      </div>

      <div className="absolute bottom-[4%] left-[9%] flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#e2e0d4]/70">
        <span className={cn('h-1.5 w-1.5 rounded-full', isPlaying ? 'bg-[#a8c17b]' : 'bg-[#72746e]')} />
        {isPlaying ? 'Tape running' : 'Tape paused'}
      </div>
      <span className="absolute bottom-[4%] right-[9%] font-mono text-[9px] tabular-nums text-[#e2e0d4]/75">
        {formatDuration(currentTime)}
      </span>
      {[['left-[4%]', 'top-[5%]'], ['right-[4%]', 'top-[5%]'], ['left-[4%]', 'bottom-[5%]'], ['right-[4%]', 'bottom-[5%]']].map(([x, y]) => (
        <span key={`${x}-${y}`} className={cn('absolute h-2 w-2 rounded-full border border-black/60 bg-[#494d4e] shadow-inner', x, y)} />
      ))}
    </div>
  </div>
);

const CDDeck: React.FC<{
  artwork: string;
  title: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progress: number;
}> = ({ artwork, title, isPlaying, currentTime, duration, progress }) => {
  const reduceMotion = useReducedMotion();
  const spins = isPlaying && !reduceMotion;

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#171a1e] p-[5%] shadow-[0_28px_70px_rgba(0,0,0,0.4)]">
      <div className="absolute inset-[3%] rounded-[23px] border border-white/10 bg-[linear-gradient(135deg,#343940,#191c20_65%,#282c31)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-12px_24px_rgba(0,0,0,0.38)]" />
      <div className="absolute inset-x-[13%] top-[8%] flex h-[13%] items-center justify-between rounded-md border border-black/70 bg-[#0b0e11] px-3 font-mono text-[clamp(9px,1.2vw,12px)] text-[#b8d5d0] shadow-[inset_0_0_14px_rgba(69,140,130,0.18)]">
        <span className="max-w-[65%] truncate uppercase tracking-[0.1em]">{title}</span>
        <span className="tabular-nums">{formatDuration(currentTime)} / {formatDuration(duration)}</span>
      </div>

      <div className="absolute left-1/2 top-[55%] aspect-square w-[68%] -translate-x-1/2 -translate-y-1/2">
        <div className="absolute inset-[-5%] rounded-full border border-white/15 bg-[#292d31] shadow-[0_8px_20px_rgba(0,0,0,0.45)]" />
        <motion.div
          animate={{ rotate: spins ? 360 : progress * 360 }}
          transition={
            spins
              ? { duration: 9, repeat: Infinity, ease: 'linear' }
              : { duration: reduceMotion ? 0 : 0.3, ease: 'easeOut' }
          }
          role="img"
          aria-label={isPlaying ? 'Compact disc spinning' : 'Compact disc stopped'}
          className="relative h-full w-full rounded-full border border-white/60 bg-[conic-gradient(from_12deg,#aebbc4,#e8e2d4,#9ba9b3,#f1e8d2,#a8b8c2,#d2cabe,#91a2ad,#d5dce0,#aebbc4)] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.2),0_8px_20px_rgba(0,0,0,0.38)]"
        >
          {[7, 13, 20, 28, 37, 47, 58, 70, 82, 92].map(inset => (
            <span
              key={inset}
              aria-hidden="true"
              className="absolute rounded-full border border-white/30"
              style={{ inset: `${inset / 2}%` }}
            />
          ))}
          <div className="absolute inset-[31%] overflow-hidden rounded-full border-[4px] border-[#d6dbe0] shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
            <img src={artwork} alt={`${title} disc label`} className="h-full w-full object-cover" />
          </div>
          <span className="absolute left-1/2 top-1/2 h-[8%] w-[8%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#75818a] bg-[#edf0ee] shadow-[inset_0_0_0_2px_rgba(0,0,0,0.12)]" />
          <span className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.56),transparent_25%),linear-gradient(115deg,transparent_33%,rgba(255,255,255,0.34)_49%,transparent_62%)]" />
        </motion.div>
      </div>

      <div className="absolute bottom-[8%] left-[12%] right-[12%] flex items-center justify-between text-[9px] uppercase tracking-[0.16em] text-white/45">
        <span>Compact disc</span>
        <span className="tabular-nums">{Math.round(progress * 100)}%</span>
      </div>
      <span aria-hidden="true" className="absolute left-[7%] top-[27%] h-[44%] w-[2px] bg-white/10" />
      <span aria-hidden="true" className="absolute right-[7%] top-[27%] h-[44%] w-[2px] bg-black/30" />
    </div>
  );
};

const WinampDeck: React.FC<{
  artwork: string;
  title: string;
  artistName: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  queue: Song[];
  visualizerMode: VisualizerMode;
  progress: number;
}> = ({
  artwork,
  title,
  artistName,
  isPlaying,
  currentTime,
  duration,
  queue,
  visualizerMode,
  progress
}) => (
  <div className="flex aspect-square w-full flex-col overflow-hidden rounded-[22px] border border-[#606163] bg-[#242528] p-[3.5%] font-mono text-[#e7e5dc] shadow-[0_28px_70px_rgba(0,0,0,0.44)]">
    <div className="flex h-8 shrink-0 items-center justify-between border border-[#4c4d4e] bg-[linear-gradient(#3c3d3f,#2b2c2e)] px-3 text-[9px] font-bold tracking-[0.18em] text-[#d3d1c7]">
      <span>LYRA // CLASSIC</span>
      <span className="text-[#9daf7b]">● {isPlaying ? 'PLAY' : 'PAUSE'}</span>
    </div>

    <div className="mt-2 grid min-h-0 flex-1 grid-cols-[minmax(0,1.2fr)_minmax(110px,0.8fr)] gap-2">
      <div className="flex min-h-0 flex-col gap-2">
        <div className="flex min-h-0 flex-1 gap-2 border border-[#48494b] bg-[#191a1c] p-2">
          <img src={artwork} alt="" className="aspect-square h-full max-h-[86px] rounded-sm border border-white/10 object-cover" />
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <p className="truncate text-[10px] font-bold text-[#f0eee6]">{title}</p>
            <p className="mt-1 truncate text-[9px] text-[#b3b1a9]">{artistName}</p>
            <p className="mt-2 text-[8px] uppercase tracking-[0.12em] text-[#a2b17e]">
              {isPlaying ? 'Playing from library' : 'Playback paused'}
            </p>
          </div>
        </div>
        <div className="flex h-[38%] min-h-[72px] flex-col border border-[#48494b] bg-[#111213] px-2 py-1.5">
          <div className="mb-1 flex items-center justify-between text-[7px] uppercase tracking-[0.12em] text-[#9b9b94]">
            <span>Spectrum</span>
            <span>{visualizerMode.toUpperCase()}</span>
          </div>
          <LiveVisualizer
            mode={visualizerMode}
            isPlaying={isPlaying}
            showUnavailableMessage={false}
            className="min-h-0 flex-1"
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-col border border-[#48494b] bg-[#1a1b1d]">
        <div className="flex h-7 shrink-0 items-center justify-between border-b border-[#48494b] bg-[#303134] px-2 text-[8px] font-bold uppercase tracking-[0.15em] text-[#d5d3ca]">
          <span>Playlist</span>
          <span>{queue.length + 1}</span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden p-2 text-[8px] leading-5">
          <p className="truncate text-[#b5c78b]">01 · {title}</p>
          {queue.slice(0, 4).map((song, index) => (
            <p key={`${song.id}-${index}`} className="truncate text-[#a6a49c]">
              {String(index + 2).padStart(2, '0')} · {song.title}
            </p>
          ))}
          {queue.length === 0 && <p className="text-[#777971]">Queue is empty</p>}
        </div>
        <div className="border-t border-[#48494b] px-2 py-1.5 text-[8px] tabular-nums text-[#b4b1a8]">
          {formatDuration(currentTime)} / {formatDuration(duration)}
          <div className="mt-1 h-1 overflow-hidden rounded-sm bg-black">
            <div className="h-full bg-[#adbf84]" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      </div>
    </div>

    <div className="mt-2 flex h-9 shrink-0 items-center justify-between border border-[#4c4d4e] bg-[linear-gradient(#343537,#262729)] px-3">
      <span className="text-[8px] uppercase tracking-[0.16em] text-[#9b9b94]">Digital audio deck</span>
      <span className="flex items-center gap-1.5 text-[#d8d6ce]">
        <Radio size={12} aria-hidden="true" />
        <span className="text-[8px] uppercase tracking-wider">LYRA</span>
      </span>
    </div>
  </div>
);

export const RetroDeck: React.FC<RetroDeckProps> = ({
  artwork,
  title,
  artistName,
  isPlaying,
  currentTime,
  duration,
  queue,
  visualizerMode,
  mode,
  className
}) => {
  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
  const deckClass = cn('mx-auto h-full w-full', className);

  if (mode === 'vinyl') {
    return (
      <div className={deckClass}>
        <VinylDeck artwork={artwork} title={title} isPlaying={isPlaying} progress={progress} />
      </div>
    );
  }
  if (mode === 'cassette') {
    return (
      <div className={deckClass}>
        <CassetteDeck
          artwork={artwork}
          title={title}
          artistName={artistName}
          isPlaying={isPlaying}
          currentTime={currentTime}
          progress={progress}
        />
      </div>
    );
  }
  if (mode === 'cd') {
    return (
      <div className={deckClass}>
        <CDDeck
          artwork={artwork}
          title={title}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          progress={progress}
        />
      </div>
    );
  }
  if (mode === 'winamp') {
    return (
      <div className={deckClass}>
        <WinampDeck
          artwork={artwork}
          title={title}
          artistName={artistName}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          queue={queue}
          visualizerMode={visualizerMode}
          progress={progress}
        />
      </div>
    );
  }
  return (
    <div className={deckClass}>
      <ModernDeck artwork={artwork} title={title} />
    </div>
  );
};
