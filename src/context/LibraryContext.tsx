import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Playlist, Song, Album, Artist, UserPreferences, ShareEntity, DashboardSectionConfig, ThemePalette, AudioPreset, MusicSource, FriendPresence } from '../types';
import { SONGS, ALBUMS, ARTISTS, PLAYLISTS, HERO_ALBUM_IMG, VELVET_SHADOWS_IMG } from '../data/musicData';
import { audioCacheService } from '../services/audioCache';
import { audioEngine } from '../services/audioEngine';

interface LibraryContextType {
  likedSongIds: string[];
  savedAlbumIds: string[];
  followedArtistIds: string[];
  userPlaylists: Playlist[];
  allPlaylists: Playlist[];
  userPreferences: UserPreferences;
  // Multi-source & Local Files
  localSongs: Song[];
  importLocalAudioFile: (file: File) => Promise<Song>;
  importPlaylistUrl: (platform: 'spotify' | 'apple' | 'youtube', url: string) => Promise<Playlist>;
  activeSource: MusicSource;
  setActiveSource: (source: MusicSource) => void;
  friends: FriendPresence[];
  // Offline & Downloads
  isOfflineMode: boolean;
  downloadsVerified: boolean;
  downloadedSongIds: string[];
  downloadedAlbumIds: string[];
  downloadedPlaylistIds: string[];
  isSongDownloading: (songId: string) => boolean;
  storageUsage: string;
  refreshStorageUsage: () => Promise<void>;
  toggleOfflineMode: (val?: boolean) => void;
  toggleDownloadSong: (songId: string) => void;
  isSongDownloaded: (songId: string) => boolean;
  toggleDownloadAlbum: (albumId: string) => void;
  isAlbumDownloaded: (albumId: string) => boolean;
  toggleDownloadPlaylist: (playlistId: string) => void;
  isPlaylistDownloaded: (playlistId: string) => boolean;
  clearAllDownloads: () => void;
  // Social Share
  shareEntity: ShareEntity | null;
  openShareModal: (entity: ShareEntity) => void;
  closeShareModal: () => void;
  // Standard Library Actions
  toggleLikeSong: (songId: string) => void;
  isSongLiked: (songId: string) => boolean;
  toggleSaveAlbum: (albumId: string) => void;
  isAlbumSaved: (albumId: string) => boolean;
  toggleFollowArtist: (artistId: string) => void;
  isArtistFollowed: (artistId: string) => boolean;
  createPlaylist: (name: string, description?: string) => Playlist;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addSongToPlaylist: (playlistId: string, songId: string) => void;
  removeSongFromPlaylist: (playlistId: string, songId: string) => void;
  toggleTheme: () => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  recordTrackPlay: (songId: string) => void;
  getPersonalizedRecommendations: () => {
    recommendedTracks: Song[];
    becauseYouListenedTracks: Song[];
    jumpBackInTracks: Song[];
    podcastTracks: Song[];
    topArtist: Artist | null;
    topGenre: string;
    recommendedAlbums: Album[];
    recommendedArtists: Artist[];
  };
}

const STORAGE_KEY_LIKES = 'lyra_liked_songs';
const STORAGE_KEY_SAVED_ALBUMS = 'lyra_saved_albums';
const STORAGE_KEY_FOLLOWS = 'lyra_followed_artists';
const STORAGE_KEY_USER_PLAYLISTS = 'lyra_user_playlists';
const STORAGE_KEY_PREFS = 'lyra_user_preferences';
const STORAGE_KEY_DOWNLOADED_SONGS = 'lyra_downloaded_songs';
const STORAGE_KEY_DOWNLOADED_ALBUMS = 'lyra_downloaded_albums';
const STORAGE_KEY_DOWNLOADED_PLAYLISTS = 'lyra_downloaded_playlists';
const STORAGE_KEY_OFFLINE_MODE = 'lyra_offline_mode';

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [likedSongIds, setLikedSongIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LIKES);
      return saved ? JSON.parse(saved) : ['song-burna-1', 'song-weeknd-1', 'song-billie-1'];
    } catch {
      return ['song-burna-1', 'song-weeknd-1', 'song-billie-1'];
    }
  });

  const [savedAlbumIds, setSavedAlbumIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SAVED_ALBUMS);
      return saved ? JSON.parse(saved) : ['album-african-giant', 'album-after-hours'];
    } catch {
      return ['album-african-giant', 'album-after-hours'];
    }
  });

  const [followedArtistIds, setFollowedArtistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FOLLOWS);
      return saved ? JSON.parse(saved) : ['artist-burna-boy', 'artist-the-weeknd'];
    } catch {
      return ['artist-burna-boy', 'artist-the-weeknd'];
    }
  });

  // Offline Mode & Downloads
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_OFFLINE_MODE);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const [downloadedSongIds, setDownloadedSongIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOWNLOADED_SONGS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [downloadedAlbumIds, setDownloadedAlbumIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOWNLOADED_ALBUMS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [downloadedPlaylistIds, setDownloadedPlaylistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOWNLOADED_PLAYLISTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [downloadsVerified, setDownloadsVerified] = useState(false);
  const [downloadingSongIds, setDownloadingSongIds] = useState<string[]>([]);
  const [storageUsage, setStorageUsage] = useState<string>('0 MB');
  const [playHistoryMap, setPlayHistoryMap] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('lyra_play_counts');
      return saved ? JSON.parse(saved) : { 'song-burna-1': 4, 'song-weeknd-1': 2 };
    } catch {
      return { 'song-burna-1': 4, 'song-weeknd-1': 2 };
    }
  });

  const recordTrackPlay = useCallback((songId: string) => {
    setPlayHistoryMap(prev => {
      const nextCount = (prev[songId] || 0) + 1;
      const updated = { ...prev, [songId]: nextCount };
      try {
        localStorage.setItem('lyra_play_counts', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const refreshStorageUsage = useCallback(async () => {
    const info = await audioCacheService.getStorageUsage();
    setStorageUsage(info.formatted);
  }, []);

  useEffect(() => {
    refreshStorageUsage();
    return audioCacheService.subscribeDownloads((songId, isDownloading) => {
      setDownloadingSongIds(prev =>
        isDownloading ? [...prev, songId] : prev.filter(id => id !== songId)
      );
      refreshStorageUsage();
    });
  }, [refreshStorageUsage]);

  const isSongDownloading = useCallback((songId: string) => downloadingSongIds.includes(songId), [downloadingSongIds]);

  // Share Modal State
  const [shareEntity, setShareEntity] = useState<ShareEntity | null>(null);

  const [userPlaylists, setUserPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER_PLAYLISTS);
      return saved
        ? JSON.parse(saved)
        : [
          {
            id: 'user-playlist-1',
            name: 'Golden Reverie',
            description: 'Intimate evening acoustics and warm Afrobeats rhythms.',
            artwork: HERO_ALBUM_IMG,
            creator: 'You',
            trackIds: ['song-burna-1', 'song-weeknd-1', 'song-billie-1'],
            isUserCreated: true,
            updatedAt: 'Just now'
          }
        ];
    } catch {
      return [];
    }
  });

  const [userPreferences, setUserPreferences] = useState<UserPreferences>(() => {
    const DEFAULT_DASHBOARD_SECTIONS: DashboardSectionConfig[] = [
      { id: 'spotlight',       label: 'Featured Spotlight',   enabled: true },
      { id: 'made-for-you',    label: 'Made For You',         enabled: true },
      { id: 'because-listened',label: 'Because You Listened', enabled: true },
      { id: 'podcasts',        label: 'Podcasts & Shows',     enabled: true },
      { id: 'jump-back',       label: 'Jump Back In',         enabled: true },
      { id: 'editorial',       label: 'Editorial Playlists',  enabled: true },
      { id: 'artists',         label: 'Artists to Follow',    enabled: true },
    ];
    const defaults: UserPreferences = {
      theme: 'dark',
      themePalette: 'purple',
      reactiveBackground: true,
      filmGrain: false,
      fontChoice: 'sans',
      deckMode: 'modern',
      visualizerMode: 'bars',
      vibePreset: 'midnight-glass',
      lyricTheme: 'karaoke-spotlight',
      lyricGlowIntensity: 0.8,
      bottomVisualizerStyle: 'bars',
      avatarGlow: 'rainbow',
      listeningMood: 'Locked In',
      userName: 'Alex Rivers',
      playbackSpeed: 1.0,
      audioPreset: 'flat',
      vinylStopEffect: false,
      autoplay: true,
      defaultShuffle: false,
      volume: 0.8,
      crossfadeDuration: 4,
      dashboardSections: DEFAULT_DASHBOARD_SECTIONS,
      playlistStickers: {},
    };
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PREFS);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<UserPreferences>;
        return {
          ...defaults,
          ...parsed,
          dashboardSections: parsed.dashboardSections?.length
            ? parsed.dashboardSections
            : defaults.dashboardSections,
        };
      }
    } catch {
      // ignore
    }
    return defaults;
  });

  // Listen to browser network connectivity changes
  useEffect(() => {
    const handleOnline = () => {
      // Automatic detection - if user wasn't forcing offline mode
      const manual = localStorage.getItem(STORAGE_KEY_OFFLINE_MODE);
      if (manual !== 'true') {
        setIsOfflineMode(false);
      }
    };
    const handleOffline = () => {
      setIsOfflineMode(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const storedSongIds = new Set(downloadedSongIds);
    const storedAlbumIds = new Set(downloadedAlbumIds);
    const storedPlaylistIds = new Set(downloadedPlaylistIds);
    const playlists = [...PLAYLISTS, ...userPlaylists];

    const verifyStoredDownloads = async () => {
      const cachedSongIds = new Set(
        (await Promise.all(
          [...storedSongIds].map(async id =>
            (await audioCacheService.isTrackCached(id)) ? id : null
          )
        )).filter((id): id is string => id !== null)
      );
      const cachedAlbumIds = new Set(
        [...storedAlbumIds].filter(id => {
          const album = ALBUMS.find(item => item.id === id);
          return Boolean(
            album?.trackIds.length &&
            album.trackIds.every(trackId => cachedSongIds.has(trackId))
          );
        })
      );
      const cachedPlaylistIds = new Set(
        [...storedPlaylistIds].filter(id => {
          const playlist = playlists.find(item => item.id === id);
          return Boolean(
            playlist?.trackIds.length &&
            playlist.trackIds.every(trackId => cachedSongIds.has(trackId))
          );
        })
      );

      if (!active) return;
      setDownloadedSongIds(current =>
        current.filter(id => !storedSongIds.has(id) || cachedSongIds.has(id))
      );
      setDownloadedAlbumIds(current =>
        current.filter(id => !storedAlbumIds.has(id) || cachedAlbumIds.has(id))
      );
      setDownloadedPlaylistIds(current =>
        current.filter(id => !storedPlaylistIds.has(id) || cachedPlaylistIds.has(id))
      );
      setDownloadsVerified(true);
    };

    void verifyStoredDownloads();
    return () => {
      active = false;
    };
  }, []);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LIKES, JSON.stringify(likedSongIds));
  }, [likedSongIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SAVED_ALBUMS, JSON.stringify(savedAlbumIds));
  }, [savedAlbumIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_FOLLOWS, JSON.stringify(followedArtistIds));
  }, [followedArtistIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USER_PLAYLISTS, JSON.stringify(userPlaylists));
  }, [userPlaylists]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DOWNLOADED_SONGS, JSON.stringify(downloadedSongIds));
  }, [downloadedSongIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DOWNLOADED_ALBUMS, JSON.stringify(downloadedAlbumIds));
  }, [downloadedAlbumIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DOWNLOADED_PLAYLISTS, JSON.stringify(downloadedPlaylistIds));
  }, [downloadedPlaylistIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_OFFLINE_MODE, JSON.stringify(isOfflineMode));
  }, [isOfflineMode]);

  // Apply theme to documentElement
  useEffect(() => {
    const root = document.documentElement;
    // Theme base
    if (userPreferences.theme === 'dark' || userPreferences.theme === 'oled') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    // OLED sub-class
    root.classList.toggle('theme-oled', userPreferences.theme === 'oled');

    // Color palette class
    const palettes = ['purple','emerald','cyan','amber','rose','monochrome'];
    palettes.forEach(p => root.classList.remove(`palette-${p}`));
    root.classList.add(`palette-${userPreferences.themePalette}`);

    // Custom accent override
    if (userPreferences.customAccentColor) {
      root.style.setProperty('--accent', userPreferences.customAccentColor);
    } else {
      root.style.removeProperty('--accent');
    }

    // Font choice
    const fonts = ['sans','serif','mono'];
    fonts.forEach(f => root.classList.remove(`font-choice-${f}`));
    root.classList.add(`font-choice-${userPreferences.fontChoice}`);

    // Film grain
    root.classList.toggle('film-grain', userPreferences.filmGrain);

    // Vibe Presets (1-Click Skins)
    const vibes = ['midnight-glass', 'retro-cassette', 'cyber-neon', 'paper-minimal'];
    vibes.forEach(v => root.classList.remove(`vibe-${v}`));
    if (userPreferences.vibePreset) {
      root.classList.add(`vibe-${userPreferences.vibePreset}`);
    }

    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(userPreferences));
    // Sync audio engine
    audioEngine.applyAudioPreset(userPreferences.audioPreset);
    audioEngine.setPlaybackRate(userPreferences.playbackSpeed);
  }, [userPreferences]);

  // Multi-source & Local Audio state
  const [localSongs, setLocalSongs] = useState<Song[]>(() => {
    try {
      const saved = localStorage.getItem('lyra_local_songs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeSource, setActiveSource] = useState<MusicSource>('all');
  const [friends] = useState<FriendPresence[]>([
    {
      id: 'friend-1',
      name: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      mood: 'Late Night Drive',
      avatarGlow: 'neon',
      currentSongTitle: 'Blinding Lights (After Hours Cut)',
      artistName: 'The Weeknd',
      isLive: true,
      listenerCount: 4
    },
    {
      id: 'friend-2',
      name: 'Marcus Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      mood: 'Coding Mode',
      avatarGlow: 'rainbow',
      currentSongTitle: 'Lofi Midnight Rain',
      artistName: 'Lofi Girl Collective',
      isLive: true,
      listenerCount: 12
    },
    {
      id: 'friend-3',
      name: 'Sora Tanaka',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
      mood: 'In My Feels',
      avatarGlow: 'fire',
      currentSongTitle: 'Birds of a Feather',
      artistName: 'Billie Eilish',
      isLive: false,
      listenerCount: 0
    }
  ]);

  const importLocalAudioFile = useCallback(async (file: File): Promise<Song> => {
    const objectUrl = URL.createObjectURL(file);
    const fileName = file.name.replace(/\.[^/.]+$/, '');
    const newSong: Song = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: fileName,
      artistId: 'artist-local-user',
      artistName: 'Local Audio Library',
      albumId: 'album-local-files',
      albumTitle: 'Local Audio Uploads',
      artwork: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
      duration: 195,
      genre: 'Local Audio',
      audioUrl: objectUrl,
      source: 'local',
      sourceFile: file,
      playsCount: 0,
      year: new Date().getFullYear(),
      type: 'music',
      lyrics: [
        { time: 0, text: `Now streaming local audio: ${fileName}` },
        { time: 10, text: 'Decoded in-memory buffer streaming into Web Audio DSP' },
        { time: 30, text: 'Real-time frequency visualizers and karaoke spotlight active' }
      ]
    };

    setLocalSongs(prev => [newSong, ...prev]);
    return newSong;
  }, []);

  const importPlaylistUrl = useCallback(async (platform: 'spotify' | 'apple' | 'youtube', url: string): Promise<Playlist> => {
    const playlistId = `imported-${platform}-${Date.now()}`;
    const brandName = platform === 'spotify' ? 'Spotify' : platform === 'apple' ? 'Apple Music' : 'YouTube Music';
    const newPlaylist: Playlist = {
      id: playlistId,
      name: `Imported ${brandName} Mix`,
      description: `Aggregated collection synced from ${url || brandName}.`,
      artwork: platform === 'spotify'
        ? 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&w=400&q=80'
        : platform === 'apple'
        ? 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80'
        : 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80',
      creator: `${brandName} Importer`,
      trackIds: ['song-burna-1', 'song-weeknd-1', 'song-billie-1', 'song-kendrick-1', 'song-lofi-1'],
      isUserCreated: true,
      updatedAt: 'Synced now'
    };

    setUserPlaylists(prev => [newPlaylist, ...prev]);
    return newPlaylist;
  }, []);

  // Offline / Download Methods
  const toggleOfflineMode = useCallback((val?: boolean) => {
    setIsOfflineMode(prev => (val !== undefined ? val : !prev));
  }, []);

  const toggleDownloadSong = useCallback(async (songId: string) => {
    const isAlready = downloadedSongIds.includes(songId) &&
      await audioCacheService.isTrackCached(songId);
    const song = SONGS.find(s => s.id === songId);

    if (isAlready) {
      setDownloadedSongIds(prev => prev.filter(id => id !== songId));
      if (song) {
        await audioCacheService.removeTrack(songId, song.audioUrl);
      }
      refreshStorageUsage();
    } else {
      if (!song) return;
      const ok = await audioCacheService.cacheTrack(song);
      if (ok) {
        setDownloadedSongIds(prev => prev.includes(songId) ? prev : [...prev, songId]);
        refreshStorageUsage();
      }
    }
  }, [downloadedSongIds, refreshStorageUsage]);

  const isSongDownloaded = useCallback(
    (songId: string) => downloadsVerified && downloadedSongIds.includes(songId),
    [downloadedSongIds, downloadsVerified]
  );

  const toggleDownloadAlbum = useCallback(async (albumId: string) => {
    const album = ALBUMS.find(a => a.id === albumId);
    if (!album) return;

    const isAlready = downloadedAlbumIds.includes(albumId) &&
      album.trackIds.length > 0 &&
      (await Promise.all(album.trackIds.map(id => audioCacheService.isTrackCached(id)))).every(Boolean);
    if (isAlready) {
      setDownloadedAlbumIds(prev => prev.filter(id => id !== albumId));
      for (const tid of album.trackIds) {
        const song = SONGS.find(s => s.id === tid);
        await audioCacheService.removeTrack(tid, song?.audioUrl);
      }
      setDownloadedSongIds(prev => prev.filter(tid => !album.trackIds.includes(tid)));
    } else {
      const cachedTrackIds: string[] = [];
      let allTracksCached = album.trackIds.length > 0;
      for (const tid of album.trackIds) {
        if (await audioCacheService.isTrackCached(tid)) {
          cachedTrackIds.push(tid);
          continue;
        }
        const song = SONGS.find(s => s.id === tid);
        if (!song || !(await audioCacheService.cacheTrack(song))) {
          allTracksCached = false;
        } else {
          cachedTrackIds.push(tid);
        }
      }
      setDownloadedSongIds(prev => [...new Set([...prev, ...cachedTrackIds])]);
      setDownloadedAlbumIds(prev =>
        allTracksCached
          ? prev.includes(albumId) ? prev : [...prev, albumId]
          : prev.filter(id => id !== albumId)
      );
    }
    refreshStorageUsage();
  }, [downloadedAlbumIds, refreshStorageUsage]);

  const isAlbumDownloaded = useCallback(
    (albumId: string) => downloadsVerified && downloadedAlbumIds.includes(albumId),
    [downloadedAlbumIds, downloadsVerified]
  );

  const toggleDownloadPlaylist = useCallback(async (playlistId: string) => {
    const pl = [...PLAYLISTS, ...userPlaylists].find(p => p.id === playlistId);
    if (!pl) return;

    const isAlready = downloadedPlaylistIds.includes(playlistId) &&
      pl.trackIds.length > 0 &&
      (await Promise.all(pl.trackIds.map(id => audioCacheService.isTrackCached(id)))).every(Boolean);
    if (isAlready) {
      setDownloadedPlaylistIds(prev => prev.filter(id => id !== playlistId));
      for (const tid of pl.trackIds) {
        const song = SONGS.find(s => s.id === tid);
        await audioCacheService.removeTrack(tid, song?.audioUrl);
      }
      setDownloadedSongIds(prev => prev.filter(tid => !pl.trackIds.includes(tid)));
    } else {
      const cachedTrackIds: string[] = [];
      let allTracksCached = pl.trackIds.length > 0;
      for (const tid of pl.trackIds) {
        if (await audioCacheService.isTrackCached(tid)) {
          cachedTrackIds.push(tid);
          continue;
        }
        const song = SONGS.find(s => s.id === tid);
        if (!song || !(await audioCacheService.cacheTrack(song))) {
          allTracksCached = false;
        } else {
          cachedTrackIds.push(tid);
        }
      }
      setDownloadedSongIds(prev => [...new Set([...prev, ...cachedTrackIds])]);
      setDownloadedPlaylistIds(prev =>
        allTracksCached
          ? prev.includes(playlistId) ? prev : [...prev, playlistId]
          : prev.filter(id => id !== playlistId)
      );
    }
    refreshStorageUsage();
  }, [userPlaylists, downloadedPlaylistIds, refreshStorageUsage]);

  const isPlaylistDownloaded = useCallback(
    (playlistId: string) => downloadsVerified && downloadedPlaylistIds.includes(playlistId),
    [downloadedPlaylistIds, downloadsVerified]
  );

  const clearAllDownloads = useCallback(async () => {
    setDownloadedSongIds([]);
    setDownloadedAlbumIds([]);
    setDownloadedPlaylistIds([]);
    await audioCacheService.clearAll();
    setStorageUsage('0 MB');
  }, []);

  // Share methods
  const openShareModal = useCallback((entity: ShareEntity) => {
    setShareEntity(entity);
  }, []);

  const closeShareModal = useCallback(() => {
    setShareEntity(null);
  }, []);

  // Standard Library Methods
  const toggleLikeSong = useCallback((songId: string) => {
    setLikedSongIds(prev =>
      prev.includes(songId) ? prev.filter(id => id !== songId) : [...prev, songId]
    );
  }, []);

  const isSongLiked = useCallback((songId: string) => likedSongIds.includes(songId), [likedSongIds]);

  const toggleSaveAlbum = useCallback((albumId: string) => {
    setSavedAlbumIds(prev =>
      prev.includes(albumId) ? prev.filter(id => id !== albumId) : [...prev, albumId]
    );
  }, []);

  const isAlbumSaved = useCallback((albumId: string) => savedAlbumIds.includes(albumId), [savedAlbumIds]);

  const toggleFollowArtist = useCallback((artistId: string) => {
    setFollowedArtistIds(prev =>
      prev.includes(artistId) ? prev.filter(id => id !== artistId) : [...prev, artistId]
    );
  }, []);

  const isArtistFollowed = useCallback((artistId: string) => followedArtistIds.includes(artistId), [followedArtistIds]);

  const createPlaylist = useCallback((name: string, description = 'Curated personal collection') => {
    const newPlaylist: Playlist = {
      id: `playlist-user-${Date.now()}`,
      name: name.trim() || 'Untitled Playlist',
      description,
      artwork: VELVET_SHADOWS_IMG,
      creator: 'You',
      trackIds: [],
      isUserCreated: true,
      updatedAt: 'Just now'
    };

    setUserPlaylists(prev => [newPlaylist, ...prev]);
    return newPlaylist;
  }, []);

  const renamePlaylist = useCallback((id: string, name: string) => {
    setUserPlaylists(prev =>
      prev.map(p => (p.id === id ? { ...p, name: name.trim() || p.name } : p))
    );
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    setUserPlaylists(prev => prev.filter(p => p.id !== id));
  }, []);

  const addSongToPlaylist = useCallback((playlistId: string, songId: string) => {
    setUserPlaylists(prev =>
      prev.map(p => {
        if (p.id === playlistId) {
          if (p.trackIds.includes(songId)) return p;
          return { ...p, trackIds: [...p.trackIds, songId], updatedAt: 'Just now' };
        }
        return p;
      })
    );
  }, []);

  const removeSongFromPlaylist = useCallback((playlistId: string, songId: string) => {
    setUserPlaylists(prev =>
      prev.map(p => {
        if (p.id === playlistId) {
          return { ...p, trackIds: p.trackIds.filter(id => id !== songId) };
        }
        return p;
      })
    );
  }, []);

  const toggleTheme = useCallback(() => {
    setUserPreferences(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : prev.theme === 'dark' ? 'oled' : 'light'
    }));
  }, []);

  const updatePreferences = useCallback((prefs: Partial<UserPreferences>) => {
    setUserPreferences(prev => ({ ...prev, ...prefs }));
  }, []);

  // Compute Spotify-style dynamic recommendations based on true human listening behavior
  const getPersonalizedRecommendations = useCallback(() => {
    // 1. Calculate genre and artist affinities from play history, likes, and downloads
    const genreAffinities: Record<string, number> = {};
    const artistAffinities: Record<string, number> = {};

    Object.entries(playHistoryMap).forEach(([sId, count]) => {
      const song = SONGS.find(s => s.id === sId);
      if (!song) return;
      genreAffinities[song.genre] = (genreAffinities[song.genre] || 0) + count * 5;
      artistAffinities[song.artistId] = (artistAffinities[song.artistId] || 0) + count * 6;
    });

    likedSongIds.forEach(sId => {
      const song = SONGS.find(s => s.id === sId);
      if (!song) return;
      genreAffinities[song.genre] = (genreAffinities[song.genre] || 0) + 12;
      artistAffinities[song.artistId] = (artistAffinities[song.artistId] || 0) + 14;
    });

    downloadedSongIds.forEach(sId => {
      const song = SONGS.find(s => s.id === sId);
      if (!song) return;
      genreAffinities[song.genre] = (genreAffinities[song.genre] || 0) + 18;
      artistAffinities[song.artistId] = (artistAffinities[song.artistId] || 0) + 20;
    });

    // Identify top genre and top artist based on listening
    const sortedGenres = Object.entries(genreAffinities).sort((a, b) => b[1] - a[1]);
    const topGenre = sortedGenres.length > 0 ? sortedGenres[0][0] : 'Afrobeats';

    const sortedArtists = Object.entries(artistAffinities).sort((a, b) => b[1] - a[1]);
    const topArtistId = sortedArtists.length > 0 ? sortedArtists[0][0] : 'artist-burna-boy';
    const topArtist = ARTISTS.find(a => a.id === topArtistId) || ARTISTS[0];

    // Separate music from podcasts
    const musicTracks = SONGS.filter(s => s.type !== 'podcast');
    const podcastTracks = SONGS.filter(s => s.type === 'podcast');

    // "Made For You" - Score based on user affinity weights
    const recommendedTracks = [...musicTracks].sort((a, b) => {
      const aScore =
        (genreAffinities[a.genre] || 0) * 8 +
        (artistAffinities[a.artistId] || 0) * 10 +
        (playHistoryMap[a.id] || 0) * 3 +
        a.playsCount / 10000000;
      const bScore =
        (genreAffinities[b.genre] || 0) * 8 +
        (artistAffinities[b.artistId] || 0) * 10 +
        (playHistoryMap[b.id] || 0) * 3 +
        b.playsCount / 10000000;
      return bScore - aScore;
    });

    // "Because you listened to [Top Artist]"
    const becauseYouListenedTracks = musicTracks.filter(
      s => s.artistId === topArtistId || s.genre === topGenre
    );

    // "Jump Back In" - Tracks with actual listen count or liked
    const jumpBackInTracks = [...musicTracks]
      .filter(s => (playHistoryMap[s.id] || 0) > 0 || likedSongIds.includes(s.id))
      .sort((a, b) => (playHistoryMap[b.id] || 0) - (playHistoryMap[a.id] || 0));

    const finalJumpBackIn = jumpBackInTracks.length >= 3 ? jumpBackInTracks : musicTracks.slice(0, 6);

    const recommendedAlbums = ALBUMS.filter(a => a.genre.includes(topGenre) || a.artistId === topArtistId);
    const finalAlbums = recommendedAlbums.length ? recommendedAlbums : ALBUMS.slice(0, 4);

    const recommendedArtists = ARTISTS.filter(a => a.id !== topArtistId && a.genres.some(g => g.includes(topGenre)));
    const finalArtists = recommendedArtists.length ? recommendedArtists : ARTISTS.slice(0, 4);

    return {
      recommendedTracks: recommendedTracks.slice(0, 8),
      becauseYouListenedTracks: becauseYouListenedTracks.length ? becauseYouListenedTracks.slice(0, 6) : musicTracks.slice(0, 6),
      jumpBackInTracks: finalJumpBackIn.slice(0, 6),
      podcastTracks: podcastTracks.slice(0, 4),
      topArtist,
      topGenre,
      recommendedAlbums: finalAlbums,
      recommendedArtists: finalArtists
    };
  }, [playHistoryMap, likedSongIds, downloadedSongIds]);

  const allPlaylists = [...PLAYLISTS, ...userPlaylists];

  return (
    <LibraryContext.Provider
      value={{
        likedSongIds,
        savedAlbumIds,
        followedArtistIds,
        userPlaylists,
        allPlaylists,
        userPreferences,
        // Multi-source & Local Files
        localSongs,
        importLocalAudioFile,
        importPlaylistUrl,
        activeSource,
        setActiveSource,
        friends,
        // Offline & Downloads
        isOfflineMode,
        downloadsVerified,
        downloadedSongIds: downloadsVerified ? downloadedSongIds : [],
        downloadedAlbumIds: downloadsVerified ? downloadedAlbumIds : [],
        downloadedPlaylistIds: downloadsVerified ? downloadedPlaylistIds : [],
        isSongDownloading,
        storageUsage,
        refreshStorageUsage,
        toggleOfflineMode,
        toggleDownloadSong,
        isSongDownloaded,
        toggleDownloadAlbum,
        isAlbumDownloaded,
        toggleDownloadPlaylist,
        isPlaylistDownloaded,
        clearAllDownloads,
        // Share
        shareEntity,
        openShareModal,
        closeShareModal,
        // Actions
        toggleLikeSong,
        isSongLiked,
        toggleSaveAlbum,
        isAlbumSaved,
        toggleFollowArtist,
        isArtistFollowed,
        createPlaylist,
        renamePlaylist,
        deletePlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        toggleTheme,
        updatePreferences,
        recordTrackPlay,
        getPersonalizedRecommendations
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = (): LibraryContextType => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};
