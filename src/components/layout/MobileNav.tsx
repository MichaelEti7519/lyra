import React from 'react';
import { Compass, Home, Library, Mic, Search } from 'lucide-react';
import { ActiveView } from '../../types';
import { cn } from '../../utils/cn';

interface MobileNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
}

const tabs = [
  { id: 'home' as ActiveView, label: 'Home', icon: Home },
  { id: 'discover' as ActiveView, label: 'Discover', icon: Compass },
  { id: 'search' as ActiveView, label: 'Search', icon: Search },
  { id: 'podcasts' as ActiveView, label: 'Podcasts', icon: Mic },
  { id: 'library' as ActiveView, label: 'Library', icon: Library }
];

export const MobileNav: React.FC<MobileNavProps> = ({ activeView, onNavigate }) => {
  const libraryViews: ActiveView[] = ['library', 'liked-songs', 'playlist', 'album', 'artist'];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-surface/92 pb-safe backdrop-blur-2xl md:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive =
            activeView === tab.id || (tab.id === 'library' && libraryViews.includes(activeView));

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="flex h-14 flex-col items-center justify-center gap-1 transition-colors active:scale-95"
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.1 : 1.7}
                className={cn(isActive ? 'text-accent' : 'text-faint')}
              />
              <span
                className={cn(
                  'text-[11px] leading-none',
                  isActive ? 'font-semibold text-ink' : 'text-muted'
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
