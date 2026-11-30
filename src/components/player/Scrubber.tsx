import React from 'react';
import { cn } from '../../utils/cn';

interface ScrubberProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  step?: number;
  className?: string;
  /** Accent fill; volume uses the same control at a smaller width. */
  tone?: 'accent' | 'ink';
}

/**
 * Progress/volume slider with a 20px interaction band and a visible thumb,
 * keeping the visuals slim without sacrificing touch accuracy.
 */
export const Scrubber: React.FC<ScrubberProps> = ({
  value,
  max,
  onChange,
  label,
  step = 1,
  className,
  tone = 'accent'
}) => {
  const safeMax = max > 0 ? max : 1;
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100));

  return (
    <div className={cn('group relative flex h-5 w-full items-center', className)}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
        <div
          className={cn('h-full rounded-full', tone === 'accent' ? 'bg-accent' : 'bg-ink')}
          style={{ width: `${percent}%` }}
        />
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
        style={{ left: `${percent}%` }}
      />

      <input
        type="range"
        min={0}
        max={safeMax}
        step={step}
        value={value}
        onChange={event => onChange(Number(event.target.value))}
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0"
      />
    </div>
  );
};
