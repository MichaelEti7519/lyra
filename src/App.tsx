import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { ActiveView, Song } from './types';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { MobileNav } from './components/layout/MobileNav';
import { MobileSideDrawer } from './components/layout/MobileSideDrawer';
import { MiniPlayer } from './components/player/MiniPlayer';
import { MobileMiniPlayer } from './components/player/MobileMiniPlayer';
import { ExpandedPlayer } from './components/player/ExpandedPlayer';
import { QueueDrawer } from './components/player/QueueDrawer';
import { AddToPlaylistModal } from './components/common/AddToPlaylistModal';
import { ShareModal } from './components/common/ShareModal';

import { HomePage } from './pages/HomePage';
import { DiscoverPage } from './pages/DiscoverPage';
import { SearchPage } from './pages/SearchPage';
import { LibraryPage } from './pages/LibraryPage';
import { ArtistPage } from './pages/ArtistPage';
import { AlbumPage } from './pages/AlbumPage';
import { PlaylistPage } from './pages/PlaylistPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { CustomizationPage } from './pages/CustomizationPage';

const AppShell: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeEntityId, setActiveEntityId] = useState<string | undefined>(undefined);
  const [addToPlaylistSong, setAddToPlaylistSong] = useState<Song | null>(null);
  const [isAccountSheetOpen, setIsAccountSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { showQueue, toggleQueue, togglePlay, isExpanded, toggleExpanded } = usePlayer();
  const { isOfflineMode, toggleOfflineMode, downloadedSongIds, shareEntity, closeShareModal } =
    useLibrary();
  const libraryTab = (['all', 'liked', 'downloads', 'playlists', 'albums', 'artists'] as const)
    .find(tab => tab === activeEntityId);

  const handleNavigate = useCallback((view: ActiveView, entityId?: string) => {
    setActiveView(view);
    setActiveEntityId(entityId);
    document.getElementById('main-content-scroll')?.scrollTo({ top: 0 });
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setActiveView('search');
    setActiveEntityId(undefined);
    document.getElementById('main-content-scroll')?.scrollTo({ top: 0 });
  }, []);

  // Global shortcuts: Space toggles playback, Escape unwinds the top-most surface.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (event.code === 'Space' && !isTyping) {
        // Let the focused control handle Space itself (buttons, switches, links).
        if (target?.closest('button, a, [role="switch"], [role="menu"]')) return;
        event.preventDefault();
        togglePlay();
        return;
      }

      if (event.key === 'Escape') {
        if (isExpanded) {
          toggleExpanded(false);
        } else if (isAccountSheetOpen) {
          setIsAccountSheetOpen(false);
        } else if (showQueue) {
          toggleQueue(false);
        } else if (shareEntity) {
          closeShareModal();
        } else if (addToPlaylistSong) {
          setAddToPlaylistSong(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    togglePlay,
    isExpanded,
    toggleExpanded,
    isAccountSheetOpen,
    showQueue,
    toggleQueue,
    addToPlaylistSong,
    shareEntity,
    closeShareModal
  ]);

  // Mobile edge-swipe opens the account sheet.
  useEffect(() => {
    let startX = 0;
    let startY = 0;

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (event.changedTouches.length !== 1) return;
      const deltaX = event.changedTouches[0].clientX - startX;
      const deltaY = Math.abs(event.changedTouches[0].clientY - startY);
      if (startX < 28 && deltaX > 48 && deltaY < 70) {
        setIsAccountSheetOpen(true);
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const openAddToPlaylist = (song: Song) => setAddToPlaylistSong(song);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-canvas text-ink">
      <Sidebar
        activeView={activeView}
        activeEntityId={activeEntityId}
        onNavigate={handleNavigate}
        onOpenNewPlaylistModal={() => handleNavigate('library')}
      />

      <div className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <TopHeader
          onNavigate={handleNavigate}
          onOpenAccount={() => setIsAccountSheetOpen(true)}
          onSearch={handleSearch}
        />

        {isOfflineMode && (
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-warning/25 bg-warning/10 px-4 py-2 text-xs text-warning sm:px-6">
            <WifiOff size={14} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              Offline mode — only {downloadedSongIds.length} downloaded{' '}
              {downloadedSongIds.length === 1 ? 'track is' : 'tracks are'} playable.
            </span>
            <button
              type="button"
              onClick={() => handleNavigate('library')}
              className="font-semibold underline underline-offset-2"
            >
              Show downloads
            </button>
            <button
              type="button"
              onClick={() => toggleOfflineMode(false)}
              className="font-semibold underline underline-offset-2"
            >
              Go back online
            </button>
          </div>
        )}

        <main
          id="main-content-scroll"
          className="no-scrollbar flex-1 overflow-y-auto scroll-smooth"
        >
          <div
            key={activeView + (activeEntityId ?? '') + (activeView === 'search' ? searchQuery : '')}
            className="mx-auto w-full max-w-[1280px] animate-rise-in px-4 pb-40 pt-5 sm:px-7 md:pb-10 lg:px-8 xl:px-10"
          >
            {activeView === 'home' && (
              <HomePage onNavigate={handleNavigate} onOpenAddToPlaylist={openAddToPlaylist} />
            )}

            {activeView === 'podcasts' && (
              <HomePage
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
                initialFilter="podcasts"
              />
            )}

            {activeView === 'discover' && (
              <DiscoverPage
                initialGenreId={activeEntityId}
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
              />
            )}

            {activeView === 'search' && (
              <SearchPage
                initialQuery={searchQuery}
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
              />
            )}

            {(activeView === 'library' || activeView === 'liked-songs') && (
              <LibraryPage
                showOnlyLiked={activeView === 'liked-songs'}
                initialTab={libraryTab}
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
              />
            )}

            {activeView === 'artist' && (
              <ArtistPage
                artistId={activeEntityId || 'artist-burna-boy'}
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
              />
            )}

            {activeView === 'album' && (
              <AlbumPage
                albumId={activeEntityId || 'album-african-giant'}
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
              />
            )}

            {activeView === 'playlist' && (
              <PlaylistPage
                playlistId={activeEntityId || 'playlist-editorial-daily'}
                onNavigate={handleNavigate}
                onOpenAddToPlaylist={openAddToPlaylist}
              />
            )}

            {activeView === 'settings' && <ProfileSettingsPage onNavigate={handleNavigate} />}

            {activeView === 'customization' && <CustomizationPage />}
          </div>
        </main>

        <MiniPlayer />
        <MobileMiniPlayer />
        <MobileNav activeView={activeView} onNavigate={handleNavigate} />
      </div>

      <MobileSideDrawer
        isOpen={isAccountSheetOpen}
        onClose={() => setIsAccountSheetOpen(false)}
        activeView={activeView}
        activeEntityId={activeEntityId}
        onNavigate={handleNavigate}
        onOpenNewPlaylistModal={() => handleNavigate('library')}
      />

      <ExpandedPlayer />
      <QueueDrawer isOpen={showQueue && !isExpanded} onClose={() => toggleQueue(false)} />
      <AddToPlaylistModal
        song={addToPlaylistSong}
        isOpen={Boolean(addToPlaylistSong)}
        onClose={() => setAddToPlaylistSong(null)}
      />
      <ShareModal
        entity={shareEntity}
        isOpen={Boolean(shareEntity)}
        onClose={closeShareModal}
      />
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LibraryProvider>
        <PlayerProvider>
          <AppShell />
        </PlayerProvider>
      </LibraryProvider>
    </MotionConfig>
  );
}
