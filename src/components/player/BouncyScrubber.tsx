import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDuration } from '../../utils/formatters';
import { cn } from '../../utils/cn';

interface BouncyScrubberProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  step?: number;
  className?: string;
  showWaveform?: boolean;
}

export const BouncyScrubber: React.FC<BouncyScrubberProps> = ({
  value,
  max,
  onChange,
  label,
  step = 1,
  className,
  showWaveform = true
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const [hoverPercent, setHoverPercent] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const safeMax = max > 0 ? max : 1;
  const currentPercent = Math.min(100, Math.max(0, (value / safeMax) * 100));

  // Pseudo-random deterministic waveform bars for tactile preview
  const waveformBars = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const seed = Math.sin(i * 0.45) * 0.5 + 0.5;
      const height = Math.max(20, Math.round(seed * 100));
      return height;
    });
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const pct = (x / rect.width) * 100;
    setHoverPercent(pct);
  };

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => {
        setIsHovering(false);
        setHoverPercent(null);
      }}
      onPointerMove={handlePointerMove}
      className={cn('group relative flex h-7 w-full cursor-pointer items-center select-none', className)}
    >
      {/* Live Waveform Preview Popover on Hover / Drag */}
      <AnimatePresence>
        {(isHovering || isDragging) && hoverPercent !== null && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: -42, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            className="pointer-events-none absolute z-30 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${hoverPercent}%` }}
          >
            {showWaveform && (
              <div className="mb-1.5 flex h-7 items-end gap-[1.5px] rounded-lg border border-line bg-surface/90 px-2 py-1 shadow-floating backdrop-blur-md">
                {waveformBars.slice(0, 24).map((h, idx) => {
                  const barProgress = (idx / 24) * 100;
                  const isPassed = barProgress <= (hoverPercent ?? 0);
                  return (
                    <span
                      key={idx}
                      className={cn(
                        'w-[2px] rounded-full transition-colors duration-150',
                        isPassed ? 'bg-accent' : 'bg-surface-3'
                      )}
                      style={{ height: `${Math.max(15, (h / 100) * 18)}px` }}
                    />
                  );
                })}
              </div>
            )}
            <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold tabular-nums text-ink shadow-md">
              {formatDuration((hoverPercent / 100) * safeMax)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Track background */}
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-surface-3/80 transition-all group-hover:h-2">
        {/* Subtle background waveform silhouette */}
        {showWaveform && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-1 opacity-20">
            {waveformBars.map((h, i) => (
              <span
                key={i}
                className="w-[1.5px] rounded-full bg-ink"
                style={{ height: `${Math.max(2, (h / 100) * 8)}px` }}
              />
            ))}
          </div>
        )}

        {/* Progress fill with spring smooth glow */}
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent to-accent-hover transition-[width] duration-75 shadow-xs"
          style={{ width: `${currentPercent}%` }}
        />
      </div>

      {/* Tactile Bouncy Thumb */}
      <motion.div
        animate={{
          scale: isDragging ? 1.4 : isHovering ? 1.2 : 0.8,
          opacity: isHovering || isDragging ? 1 : 0
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 26 }}
        className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-ink shadow-md"
        style={{ left: `${currentPercent}%` }}
      />

      <input
        type="range"
        min={0}
        max={safeMax}
        step={step}
        value={value}
        onPointerDown={() => setIsDragging(true)}
        onPointerUp={() => setIsDragging(false)}
        onChange={event => onChange(Number(event.target.value))}
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0"
      />
    </div>
  );
};
