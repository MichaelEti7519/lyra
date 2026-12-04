import React, { useEffect, useRef, useState } from 'react';
import { Moon, Search, Sun, X } from 'lucide-react';
import { Logo } from '../common/Logo';
import { useLibrary } from '../../context/LibraryContext';
import { ActiveView } from '../../types';
import { cn } from '../../utils/cn';

interface TopHeaderProps {
  onNavigate: (view: ActiveView) => void;
  onOpenAccount?: () => void;
  onSearch?: (query: string) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onNavigate, onOpenAccount, onSearch }) => {
  const { userPreferences, toggleTheme } = useLibrary();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  // "/" or Cmd/Ctrl+K focuses the global search field (desktop ergonomics).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (isTyping) return;

      const isSlash = event.key === '/';
      const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';

      if (isSlash || isCommandK) {
        event.preventDefault();
        // The field is hidden below md — send those users to the search page instead.
        if (inputRef.current?.offsetParent) {
          inputRef.current.focus();
          inputRef.current.select();
        } else {
          onNavigate('search');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNavigate]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      onNavigate('search');
      return;
    }
    onSearch?.(trimmed);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center gap-3 border-b border-line bg-canvas px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        aria-label="LYRA home"
        className="md:hidden"
      >
        <Logo size="sm" />
      </button>

      <form onSubmit={handleSubmit} role="search" className="hidden w-full max-w-[420px] md:block">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Songs, artists, albums"
            aria-label="Search the catalogue"
            className="h-10 w-full appearance-none rounded-[12px] border border-line bg-surface/80 pl-10 pr-16 text-sm text-ink placeholder:text-faint focus:border-accent/50 focus:bg-surface focus:outline-none focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <X size={15} />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 py-0.5 font-sans text-[11px] text-faint lg:block">
              /
            </kbd>
          )}
        </div>
      </form>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => onNavigate('search')}
          aria-label="Search"
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink md:hidden"
        >
          <Search size={19} />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={userPreferences.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="hidden h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink sm:flex"
        >
          {userPreferences.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          aria-label="Account and settings"
          className={cn(
            'ml-1 hidden h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong md:flex'
          )}
        >
          {(userPreferences.userName || 'L').charAt(0).toUpperCase()}
        </button>

        {onOpenAccount && (
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Open account menu"
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-ink md:hidden"
          >
            {(userPreferences.userName || 'L').charAt(0).toUpperCase()}
          </button>
        )}
      </div>
    </header>
  );
};
