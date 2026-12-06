import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDownToLine,
  ChevronRight,
  Heart,
  ListMusic,
  Palette,
  Plus,
  Settings,
  Users,
  X
} from 'lucide-react';
import { ActiveView } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { Switch } from '../ui/Switch';
import { cn } from '../../utils/cn';

interface MobileSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeView: ActiveView;
  activeEntityId?: string;
  onNavigate: (view: ActiveView, entityId?: string) => void;
  onOpenNewPlaylistModal?: () => void;
}

interface DrawerLinkProps {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  meta?: string | number;
  active?: boolean;
  onClick: () => void;
}

const DrawerLink: React.FC<DrawerLinkProps> = ({ icon: Icon, label, meta, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
      active ? 'bg-surface-2 text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'
    )}
  >
    <Icon size={18} className={cn(active ? 'text-accent' : 'text-faint')} />
    <span className="truncate">{label}</span>
    {meta !== undefined && <span className="ml-auto text-xs tabular-nums text-faint">{meta}</span>}
  </button>
);

/** Mobile account sheet: profile, saved collections and playback settings. */
export const MobileSideDrawer: React.FC<MobileSideDrawerProps> = ({
  isOpen,
  onClose,
  activeView,
  activeEntityId,
  onNavigate,
  onOpenNewPlaylistModal
}) => {
  const {
    likedSongIds,
    followedArtistIds,
    downloadedSongIds,
    userPlaylists,
    createPlaylist,
    isOfflineMode,
    toggleOfflineMode,
    userPreferences,
    toggleTheme
  } = useLibrary();

  const handleNavigate = (view: ActiveView, entityId?: string) => {
    onNavigate(view, entityId);
    onClose();
  };

  const handleCreatePlaylist = () => {
    if (onOpenNewPlaylistModal) {
      onOpenNewPlaylistModal();
    } else {
      const playlist = createPlaylist(`Playlist #${userPlaylists.length + 1}`);
      handleNavigate('playlist', playlist.id);
      return;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Account"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            drag="x"
            dragConstraints={{ left: -320, right: 0 }}
            dragElastic={{ left: 0.4, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 || info.velocity.x < -350) onClose();
            }}
            className="absolute inset-y-0 left-0 flex w-[86vw] max-w-[330px] flex-col border-r border-line bg-surface pt-safe pb-safe"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
              <span className="text-sm font-semibold text-ink">Account</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account menu"
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-sm font-semibold text-ink">
                  {(userPreferences.userName || 'L').charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {userPreferences.userName || 'Lyra listener'}
                  </p>
                  <p className="truncate text-xs text-faint">Local profile</p>
                </div>
              </div>

              <div className="space-y-0.5">
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                  Your library
                </p>
                <DrawerLink
                  icon={Heart}
                  label="Liked songs"
                  meta={likedSongIds.length}
                  active={activeView === 'liked-songs'}
                  onClick={() => handleNavigate('liked-songs')}
                />
                <DrawerLink
                  icon={Users}
                  label="Artists"
                  meta={followedArtistIds.length}
                  active={activeView === 'library' && activeEntityId === 'artists'}
                  onClick={() => handleNavigate('library', 'artists')}
                />
                <DrawerLink
                  icon={ArrowDownToLine}
                  label="Downloads"
                  meta={downloadedSongIds.length}
                  onClick={() => handleNavigate('library')}
                />
                <DrawerLink
                  icon={Settings}
                  label="Settings"
                  active={activeView === 'settings'}
                  onClick={() => handleNavigate('settings')}
                />
              </div>

              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-3 pb-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                    Playlists
                  </p>
                  <button
                    type="button"
                    onClick={handleCreatePlaylist}
                    aria-label="Create playlist"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {userPlaylists.map(playlist => (
                  <button
                    key={playlist.id}
                    type="button"
                    onClick={() => handleNavigate('playlist', playlist.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                      activeView === 'playlist' && activeEntityId === playlist.id
                        ? 'bg-surface-2 text-ink'
                        : 'text-muted hover:bg-surface-2 hover:text-ink'
                    )}
                  >
                    <ListMusic size={17} className="text-faint" />
                    <span className="truncate">{playlist.name}</span>
                    <span className="ml-auto text-xs tabular-nums text-faint">
                      {playlist.trackIds.length}
                    </span>
                  </button>
                ))}

                {userPlaylists.length === 0 && (
                  <p className="px-3 py-2 text-sm text-muted">You have no playlists yet.</p>
                )}
              </div>

              <div className="space-y-3 rounded-xl border border-line bg-canvas p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">Dark theme</p>
                    <p className="text-xs text-faint">Follow your preference</p>
                  </div>
                  <Switch
                    checked={userPreferences.theme === 'dark'}
                    onChange={toggleTheme}
                    label="Toggle dark theme"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">Offline mode</p>
                    <p className="text-xs text-faint">Play downloaded tracks only</p>
                  </div>
                  <Switch
                    checked={isOfflineMode}
                    onChange={next => toggleOfflineMode(next)}
                    label="Toggle offline mode"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1 border-t border-line p-2">
              <button
                type="button"
                onClick={() => handleNavigate('customization')}
                className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-accent transition-colors hover:text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <Palette size={17} />
                  Customize studio
                </span>
                <ChevronRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:text-ink"
              >
                <span className="flex items-center gap-2.5">
                  <Settings size={17} />
                  Full settings
                </span>
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
