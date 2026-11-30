import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  ListMusic,
  Maximize2,
  Mic2,
  Palette,
  Shuffle,
  Repeat,
  Sparkles,
  Volume2,
  VolumeX
} from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import { BouncyScrubber } from './BouncyScrubber';
import { formatDuration } from '../../utils/formatters';
import { VibePreset, BottomVisualizerStyle } from '../../types';
import { cn } from '../../utils/cn';

const VIBE_OPTIONS: { id: VibePreset; label: string; icon: string }[] = [
  { id: 'midnight-glass', label: 'Midnight', icon: '🌌' },
  { id: 'retro-cassette', label: 'Cassette', icon: '📼' },
  { id: 'cyber-neon',     label: 'Cyber',    icon: '⚡' },
  { id: 'paper-minimal',  label: 'Paper',    icon: '📄' },
];

export const FloatingNowPlayingDock: React.FC<{ onToggleLyricsStage?: () => void }> = ({
  onToggleLyricsStage
}) => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    toggleExpanded,
    toggleQueue,
    volume,
    setVolume,
    isMuted,
    toggleMute,
    shuffle,
    toggleShuffle,
    repeat,
    toggleRepeat
  } = usePlayer();

  const {
    isSongLiked,
    toggleLikeSong,
    userPreferences,
    updatePreferences
  } = useLibrary();

  const [showVibeMenu, setShowVibeMenu] = useState(false);
  const [showVolSlider, setShowVolSlider] = useState(false);

  if (!currentTrack) return null;

  const isLiked = isSongLiked(currentTrack.id);
  const vizStyle: BottomVisualizerStyle = userPreferences.bottomVisualizerStyle || 'bars';

  return (
    <div className="fixed inset-x-0 bottom-16 md:bottom-5 z-40 mx-auto max-w-4xl px-3 sm:px-6 pointer-events-none">
      <motion.div
        layout
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="pointer-events-auto relative flex flex-col gap-2 rounded-3xl border border-line/60 bg-surface/80 p-3 shadow-2xl backdrop-blur-2xl transition-all"
        style={{
          boxShadow: `0 16px 40px -12px var(--line-strong), 0 0 24px -8px var(--accent)`
        }}
      >
        {/* Top Mini Scrubber Bar */}
        <div className="flex items-center gap-2 px-2">
          <span className="text-[10px] font-medium tabular-nums text-faint">
            {formatDuration(currentTime)}
          </span>
          <BouncyScrubber
            value={currentTime}
            max={duration}
            onChange={seek}
            label="Seek playback"
            className="flex-1"
          />
          <span className="text-[10px] font-medium tabular-nums text-faint">
            {formatDuration(duration)}
          </span>
        </div>

        {/* Main Dock Controls Row */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: Track identity with tactile bounce */}
          <div className="flex min-w-0 items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleExpanded(true)}
              className="relative aspect-square h-12 w-12 shrink-0 overflow-hidden rounded-2xl shadow-sm border border-line/60"
            >
              <img
                src={currentTrack.artwork}
                alt=""
                className="h-full w-full object-cover"
              />
              {isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[1px]">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-accent animate-ping" />
                </div>
              )}
            </motion.button>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">
                {currentTrack.title}
              </p>
              <p className="truncate text-xs font-medium text-muted">
                {currentTrack.artistName}
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.8 }}
              onClick={() => toggleLikeSong(currentTrack.id)}
              className="ml-1 text-muted hover:text-accent transition-colors"
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart
                size={18}
                className={isLiked ? 'fill-accent text-accent' : 'text-muted'}
              />
            </motion.button>
          </div>

          {/* Center: Tactile Transport Controls & Mini Visualizer */}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.88 }}
              onClick={prevTrack}
              aria-label="Previous track"
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink transition-colors"
            >
              <SkipBack size={18} fill="currentColor" />
            </motion.button>

            {/* Play/Pause Button with fluid spring */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-contrast shadow-md transition-transform"
            >
              {isPlaying ? (
                <Pause size={20} fill="currentColor" />
              ) : (
                <Play size={20} fill="currentColor" className="ml-0.5" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.88 }}
              onClick={nextTrack}
              aria-label="Next track"
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink transition-colors"
            >
              <SkipForward size={18} fill="currentColor" />
            </motion.button>

            {/* Live Visualizer Pill */}
            <div className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full border border-line bg-surface-2/60">
              {vizStyle === 'bars' && (
                <div className="flex items-end gap-1 h-3.5">
                  <motion.span
                    animate={{ height: isPlaying ? ['4px', '14px', '6px'] : '4px' }}
                    transition={{ repeat: Infinity, duration: 0.6 }}
                    className="w-1 rounded-full bg-accent"
                  />
                  <motion.span
                    animate={{ height: isPlaying ? ['12px', '4px', '14px'] : '8px' }}
                    transition={{ repeat: Infinity, duration: 0.75, delay: 0.1 }}
                    className="w-1 rounded-full bg-accent"
                  />
                  <motion.span
                    animate={{ height: isPlaying ? ['6px', '14px', '4px'] : '5px' }}
                    transition={{ repeat: Infinity, duration: 0.55, delay: 0.2 }}
                    className="w-1 rounded-full bg-accent"
                  />
                </div>
              )}
              {vizStyle === 'vinyl' && (
                <motion.span
                  animate={{ rotate: isPlaying ? 360 : 0 }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: 'linear' }}
                  className="inline-block text-xs"
                >
                  💿
                </motion.span>
              )}
              {vizStyle === 'wave' && (
                <span className="text-xs text-accent font-bold tracking-tighter animate-pulse">
                  〰️
                </span>
              )}
              {vizStyle === 'particles' && (
                <span className="text-xs text-accent animate-bounce">
                  ✨
                </span>
              )}
            </div>
          </div>

          {/* Right: Stage toggles, 1-Click Vibe Presets, Queue */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Lyrics Stage Toggle */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onToggleLyricsStage}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-accent transition-colors"
              title="Toggle Stage Lyrics"
            >
              <Mic2 size={16} />
            </motion.button>

            {/* 1-Click Vibe Preset Trigger */}
            <div className="relative">
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowVibeMenu(v => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-accent transition-colors"
                title="1-Click Vibe Skins"
              >
                <Palette size={16} />
              </motion.button>

              <AnimatePresence>
                {showVibeMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: -160, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 bottom-full mb-2 z-50 flex flex-col gap-1 rounded-2xl border border-line bg-surface/95 p-2 shadow-2xl backdrop-blur-xl w-44"
                  >
                    <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-faint">
                      1-Click Vibe Skins
                    </p>
                    {VIBE_OPTIONS.map(v => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          updatePreferences({ vibePreset: v.id });
                          setShowVibeMenu(false);
                        }}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-left transition-colors',
                          userPreferences.vibePreset === v.id
                            ? 'bg-accent/15 text-accent'
                            : 'text-ink hover:bg-surface-2'
                        )}
                      >
                        <span>{v.icon}</span>
                        <span>{v.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Queue Drawer Trigger */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleQueue()}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink transition-colors"
              title="Up next queue"
            >
              <ListMusic size={16} />
            </motion.button>

            {/* Full Screen Player */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleExpanded(true)}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink transition-colors"
              title="Expand player"
            >
              <Maximize2 size={16} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
