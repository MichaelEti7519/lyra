import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  className
}) => (
  <div className={cn('flex items-end justify-between gap-4', className)}>
    <div className="min-w-0">
      <h2 className="text-[18px] font-semibold leading-snug text-ink sm:text-[20px]">{title}</h2>
      {subtitle && <p className="mt-1 text-[13px] leading-relaxed text-muted">{subtitle}</p>}
    </div>

    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted transition-colors hover:text-ink"
      >
        <span>{actionLabel}</span>
        <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
      </button>
    )}
  </div>
);
