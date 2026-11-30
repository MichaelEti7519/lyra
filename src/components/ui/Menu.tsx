import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface MenuItem {
  label: string;
  icon?: LucideIcon;
  onSelect?: () => void;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
}

interface MenuProps {
  /** Trigger element; the menu clones it to attach state and click handlers. */
  trigger: React.ReactElement<{
    onClick?: (event: React.MouseEvent) => void;
    'aria-haspopup'?: string;
    'aria-expanded'?: boolean;
  }>;
  items: MenuItem[];
  align?: 'start' | 'end';
  className?: string;
}

/**
 * Small, accessible dropdown used by track rows, the player and page headers.
 * Closes on outside click, Escape and item selection.
 */
export const Menu: React.FC<MenuProps> = ({ trigger, items, align = 'end', className }) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const triggerNode = React.cloneElement(trigger, {
    onClick: (event: React.MouseEvent) => {
      event.stopPropagation();
      setOpen(prev => !prev);
    },
    'aria-haspopup': 'menu',
    'aria-expanded': open
  });

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      {triggerNode}

      {open && (
        <div
          role="menu"
          onClick={event => event.stopPropagation()}
          className={cn(
            'absolute top-full z-50 mt-2 min-w-[220px] rounded-xl border border-line bg-surface p-1.5 shadow-floating animate-scale-in',
            align === 'end' ? 'right-0' : 'left-0'
          )}
        >
          {items.map(item => {
            const Icon = item.icon;

            return (
              <React.Fragment key={item.label}>
                {item.separatorBefore && <div className="my-1 h-px bg-line" />}
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={event => {
                    event.stopPropagation();
                    setOpen(false);
                    item.onSelect?.();
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors disabled:pointer-events-none disabled:opacity-40',
                    item.danger
                      ? 'text-danger hover:bg-danger/10'
                      : 'text-ink hover:bg-surface-2'
                  )}
                >
                  {Icon && (
                    <Icon
                      size={16}
                      className={cn('shrink-0', item.danger ? 'text-danger' : 'text-muted')}
                    />
                  )}
                  <span className="truncate">{item.label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
};
