import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDownToLine,
  BadgeCheck,
  Compass,
  Heart,
  Home,
  Library,
  ListMusic,
  type LucideIcon,
  Mic,
  Moon,
  Palette,
  Plus,
  Search,
  Settings,
  Smartphone,
  Sun,
  Users
} from 'lucide-react';
import { ActiveView } from '../../types';
import { Logo } from '../common/Logo';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { ARTISTS } from '../../data/musicData';
import { pwaService } from '../../services/pwa';
import { cn } from '../../utils/cn';

interface SidebarProps {
  activeView: ActiveView;
  activeEntityId?: string;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenNewPlaylistModal?: () => void;
}

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  active: boolean;
  onClick: () => void;
  trailing?: React.ReactNode;
  showEqualizer?: boolean;
}

const MiniEqualizer: React.FC = () => (
  <div className="flex items-end gap-[2px] h-3 ml-auto shrink-0" aria-label="Playing audio">
    <motion.span
      animate={{ height: ['4px', '12px', '6px', '12px'] }}
      transition={{ repeat: Infinity, duration: 0.75, ease: 'easeInOut' }}
      className="w-[2.5px] rounded-full bg-accent"
    />
    <motion.span
      animate={{ height: ['9px', '3px', '12px', '5px'] }}
      transition={{ repeat: Infinity, duration: 0.65, ease: 'easeInOut', delay: 0.15 }}
      className="w-[2.5px] rounded-full bg-accent"
    />
    <motion.span
      animate={{ height: ['5px', '11px', '4px', '10px'] }}
      transition={{ repeat: Infinity, duration: 0.85, ease: 'easeInOut', delay: 0.1 }}
      className="w-[2.5px] rounded-full bg-accent"
    />
  </div>
);

const NavItem: React.FC<NavItemProps> = ({
  icon: Icon,
  label,
  active,
  onClick,
  trailing,
  showEqualizer = false
}) => (
  <motion.button
    type="button"
    onClick={onClick}
    whileHover={{ x: 3 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'group relative flex h-10 w-full items-center gap-3 rounded-[10px] px-3 text-[13.5px] font-medium transition-colors',
      active ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
    )}
  >
    {active && (
      <motion.div
        layoutId="sidebar-active-indicator"
        className="absolute inset-0 rounded-[10px] border border-line bg-surface-2/90 shadow-sm"
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      />
    )}
    <Icon
      size={18}
      strokeWidth={active ? 2 : 1.75}
      className={cn(
        'relative z-10 shrink-0 transition-colors',
        active ? 'text-accent' : 'text-faint group-hover:text-muted'
      )}
    />
    <span className="relative z-10 truncate">{label}</span>
    {showEqualizer && <div className="relative z-10 ml-auto"><MiniEqualizer /></div>}
    {!showEqualizer && trailing !== undefined && (
      <span className="relative z-10 ml-auto shrink-0 text-xs tabular-nums text-faint group-hover:text-muted">
        {trailing}
      </span>
    )}
  </motion.button>
);

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  activeEntityId,
  onNavigate,
  onOpenNewPlaylistModal
}) => {
  const {
    likedSongIds,
    followedArtistIds,
    userPlaylists,
    downloadedSongIds,
    userPreferences,
    toggleTheme,
    createPlaylist
  } = useLibrary();

  const { isPlaying, currentTrack } = usePlayer();
  const [canInstall, setCanInstall] = useState(() => pwaService.canInstall());

  useEffect(() => {
    return pwaService.subscribe(() => {
      setCanInstall(pwaService.canInstall());
    });
  }, []);

  const handleCreatePlaylist = () => {
    if (onOpenNewPlaylistModal) {
      onOpenNewPlaylistModal();
      return;
    }
    const playlist = createPlaylist(`Playlist #${userPlaylists.length + 1}`);
    onNavigate('playlist', playlist.id);
  };

  const followedArtists = ARTISTS.filter(a => followedArtistIds.includes(a.id));

  return (
    <aside className="hidden w-[224px] shrink-0 flex-col border-r border-line/70 bg-canvas/96 px-2 select-none md:flex lg:w-[236px]">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-5">
        <motion.button
          type="button"
          onClick={() => onNavigate('home')}
          aria-label="LYRA home"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="focus:outline-hidden"
        >
          <Logo size="md" />
        </motion.button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary" className="space-y-0.5 px-3">
        <NavItem
          icon={Home}
          label="Home"
          active={activeView === 'home'}
          onClick={() => onNavigate('home')}
        />
        <NavItem
          icon={Compass}
          label="Discover"
          active={activeView === 'discover'}
          onClick={() => onNavigate('discover')}
        />
        <NavItem
          icon={Search}
          label="Search"
          active={activeView === 'search'}
          onClick={() => onNavigate('search')}
        />
        <NavItem
          icon={Mic}
          label="Podcasts"
          active={activeView === 'podcasts'}
          onClick={() => onNavigate('podcasts')}
        />
        <NavItem
          icon={Palette}
          label="Customize"
          active={activeView === 'customization'}
          onClick={() => onNavigate('customization')}
        />
      </nav>

      {/* Library & Playlists Section */}
      <div className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 pb-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
            Your library
          </h2>
          <motion.button
            type="button"
            onClick={handleCreatePlaylist}
            whileHover={{ scale: 1.15, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            aria-label="Create playlist"
            title="Create playlist"
            className="flex h-7 w-7 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Plus size={16} />
          </motion.button>
        </div>

        <div className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4 no-scrollbar">
          <NavItem
            icon={Library}
            label="All music"
            active={activeView === 'library' && !activeEntityId}
            onClick={() => onNavigate('library')}
          />
          <NavItem
            icon={Heart}
            label="Liked songs"
            active={activeView === 'liked-songs'}
            onClick={() => onNavigate('liked-songs')}
            trailing={likedSongIds.length}
          />
          <NavItem
            icon={Users}
            label="Artists"
            active={activeView === 'library' && activeEntityId === 'artists'}
            onClick={() => onNavigate('library', 'artists')}
            trailing={followedArtistIds.length}
          />
          <NavItem
            icon={ArrowDownToLine}
            label="Downloads"
            active={activeView === 'library' && activeEntityId === 'downloads'}
            onClick={() => onNavigate('library', 'downloads')}
            trailing={downloadedSongIds.length}
          />

          {/* Followed Artists Quick Bar */}
          {followedArtists.length > 0 && (
            <div className="pt-3">
              <div className="px-3 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-faint flex items-center justify-between">
                <span>Followed Artists</span>
                <span className="text-[11px] tabular-nums text-muted">{followedArtists.length}</span>
              </div>
              <div className="space-y-0.5">
                <AnimatePresence initial={false}>
                  {followedArtists.map(artist => (
                    <motion.button
                      key={artist.id}
                      type="button"
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      onClick={() => onNavigate('artist', artist.id)}
                      className={cn(
                        'group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors text-left',
                        activeView === 'artist' && activeEntityId === artist.id
                          ? 'bg-surface-2 text-ink font-semibold'
                          : 'text-muted hover:bg-surface-2 hover:text-ink'
                      )}
                    >
                      <img
                        src={artist.image}
                        alt=""
                        className="h-6 w-6 rounded-full object-cover shrink-0 border border-line/60"
                      />
                      <span className="truncate flex-1">{artist.name}</span>
                      {artist.verified && <BadgeCheck size={12} className="text-accent shrink-0" />}
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          <div className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
            Playlists
          </div>

          <AnimatePresence initial={false}>
            {userPlaylists.map(playlist => (
              <motion.div
                key={playlist.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <NavItem
                  icon={ListMusic}
                  label={playlist.name}
                  active={activeView === 'playlist' && activeEntityId === playlist.id}
                  onClick={() => onNavigate('playlist', playlist.id)}
                  trailing={playlist.trackIds.length}
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {userPlaylists.length === 0 && (
            <motion.button
              type="button"
              onClick={handleCreatePlaylist}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="mt-1 w-full rounded-lg border border-dashed border-line px-3 py-3 text-left text-xs text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              + Create your first playlist
            </motion.button>
          )}
        </div>
      </div>

      {/* Footer Controls & User Profile */}
      <div className="space-y-1.5 border-t border-line p-3">
        {canInstall && (
          <motion.button
            type="button"
            onClick={() => pwaService.triggerInstallPrompt()}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="group mb-1 flex h-10 w-full items-center gap-3 rounded-xl border border-accent/30 bg-accent/15 px-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-contrast"
          >
            <Smartphone size={18} className="shrink-0" />
            <span className="truncate">Install App</span>
          </motion.button>
        )}

        <NavItem
          icon={Settings}
          label="Settings"
          active={activeView === 'settings'}
          onClick={() => onNavigate('settings')}
        />

        {/* User bar with active playback equalizer */}
        <div className="mt-1 flex items-center gap-1 rounded-xl p-1 bg-surface/50 border border-line/50">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1 text-left hover:bg-surface-2 transition-colors"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-semibold text-accent border border-accent/30">
              {(userPreferences.userName || 'L').charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-ink">
                {currentTrack && isPlaying ? currentTrack.title : (userPreferences.userName || 'Lyra Listener')}
              </span>
              <span className="block truncate text-[11px] text-faint">
                {currentTrack && isPlaying ? currentTrack.artistName : 'Local profile'}
              </span>
            </span>
            {isPlaying && <MiniEqualizer />}
          </button>

          <motion.button
            type="button"
            onClick={toggleTheme}
            whileHover={{ scale: 1.15, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            aria-label={
              userPreferences.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={userPreferences.theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-3 hover:text-ink"
          >
            {userPreferences.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </motion.button>
        </div>
      </div>
    </aside>
  );
};
