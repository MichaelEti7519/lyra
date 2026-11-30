import React from 'react';
import { cn } from '../../utils/cn';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
}

export const LyraMark: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = ''
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('shrink-0', className)}
    role="img"
    aria-label="LYRA"
  >
    {/* Outer ring + lyre frame, tinted by the current text color */}
    <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.35" />
    <path
      d="M9 10C9 19.5 13 24 16 24C19 24 23 19.5 23 10"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M13 11C13 18 14.5 21 16 21C17.5 21 19 18 19 11"
      stroke="var(--accent)"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <circle cx="16" cy="13.5" r="1.75" fill="var(--accent)" />
    <line x1="8" y1="10" x2="24" y2="10" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
  </svg>
);

const iconSizes = { sm: 20, md: 24, lg: 30 } as const;
const wordSizes = { sm: 'text-sm', md: 'text-base', lg: 'text-xl' } as const;

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', iconOnly = false }) => (
  <span className={cn('flex select-none items-center gap-2.5 text-ink', className)}>
    <LyraMark size={iconSizes[size]} />
    {!iconOnly && (
      <span className={cn('text-serif uppercase tracking-[0.28em] leading-none', wordSizes[size])}>
        Lyra
      </span>
    )}
  </span>
);
