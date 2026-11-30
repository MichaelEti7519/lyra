export interface LyricWord {
  text: string;
  time: number; // in seconds
  duration: number; // in seconds
}

export interface LyricLine {
  time: number; // In seconds
  text: string;
  words?: LyricWord[]; // Optional syllable/word-level timestamps for karaoke
}

export type MusicSource = 'all' | 'local' | 'imported' | 'streaming';

export interface Song {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  artwork: string;
  duration: number; // in seconds
  genre: string;
  audioUrl?: string;
  lyrics?: LyricLine[];
  playsCount: number;
  year: number;
  type?: 'music' | 'podcast';
  source?: 'local' | 'spotify' | 'apple' | 'youtube' | 'lyra';
  sourceFile?: File;
  podcastHost?: string;
  episodeNumber?: number;
  audioTone?: {
    rootNote: number; // Base frequency (Hz)
    bpm: number;
    mode: 'ambient' | 'groove' | 'soul' | 'electro';
  };
}

export interface Artist {
  id: string;
  name: string;
  image: string;
  bio: string;
  verified: boolean;
  monthlyListeners: number;
  genres: string[];
  popularTrackIds: string[];
  albumIds: string[];
  similarArtistIds: string[];
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  artwork: string;
  releaseDate: string;
  year: number;
  genre: string;
  trackIds: string[];
  description: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  artwork: string;
  creator: string;
  trackIds: string[];
  isUserCreated?: boolean;
  updatedAt?: string;
}

export interface GenreCategory {
  id: string;
  name: string;
  tagline: string;
  bgColor: string;
  accentColor: string;
  image?: string;
}

export type ActiveView = 
  | 'home'
  | 'discover'
  | 'search'
  | 'library'
  | 'podcasts'
  | 'settings'
  | 'customization'
  | 'artist'
  | 'album'
  | 'playlist'
  | 'liked-songs'
  | 'genre';

export interface PodcastShow {
  id: string;
  title: string;
  host: string;
  artwork: string;
  description: string;
  category: string;
  totalEpisodes: number;
  episodeIds: string[];
}

export interface ViewState {
  view: ActiveView;
  entityId?: string; // artistId, albumId, playlistId, or genreId
}

export type DeckMode = 'modern' | 'vinyl' | 'cassette' | 'cd' | 'winamp';
export type VisualizerMode = 'bars' | 'wave' | 'circle' | 'minimal';
export type FontChoice = 'sans' | 'serif' | 'mono';
export type ThemePalette = 'purple' | 'emerald' | 'amber' | 'cyan' | 'rose' | 'monochrome';
export type AudioPreset = 'flat' | 'late-night' | 'lofi' | 'bass-boost' | 'vocal-air';

export type VibePreset = 'midnight-glass' | 'retro-cassette' | 'cyber-neon' | 'paper-minimal';
export type LyricTheme = 'karaoke-spotlight' | 'floating-bubbles' | 'minimalist-subtitles';
export type BottomVisualizerStyle = 'bars' | 'wave' | 'vinyl' | 'particles';
export type AvatarGlow = 'rainbow' | 'neon' | 'gold' | 'fire' | 'starlight' | 'none';
export type ListeningMood = 'Locked In' | 'Late Night Drive' | 'Chilling' | 'In My Feels' | 'Coding Mode' | 'Gym Beast';

export interface FriendPresence {
  id: string;
  name: string;
  avatar: string;
  mood: ListeningMood;
  avatarGlow: AvatarGlow;
  currentSongTitle: string;
  artistName: string;
  isLive: boolean;
  listenerCount: number;
}

export type DashboardSectionId =
  | 'spotlight'
  | 'made-for-you'
  | 'because-listened'
  | 'podcasts'
  | 'jump-back'
  | 'editorial'
  | 'artists';

export interface DashboardSectionConfig {
  id: DashboardSectionId;
  label: string;
  enabled: boolean;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'oled';
  themePalette: ThemePalette;
  customAccentColor?: string;
  reactiveBackground: boolean;
  filmGrain: boolean;
  fontChoice: FontChoice;
  deckMode: DeckMode;
  visualizerMode: VisualizerMode;
  vibePreset: VibePreset;
  lyricTheme: LyricTheme;
  lyricGlowIntensity: number; // 0.0 - 1.0
  bottomVisualizerStyle: BottomVisualizerStyle;
  avatarGlow: AvatarGlow;
  listeningMood: ListeningMood;
  userName: string;
  playbackSpeed: number; // 0.75 - 1.5
  audioPreset: AudioPreset;
  vinylStopEffect: boolean;
  audioQuality: 'High (320 kbps)' | 'Standard (160 kbps)' | 'Data saver (96 kbps)';
  autoplay: boolean;
  defaultShuffle: boolean;
  volume: number;
  crossfadeDuration: number; // in seconds (0 = off, 1-12s)
  dashboardSections: DashboardSectionConfig[];
  playlistStickers: Record<string, string>;
}

export interface ShareEntity {
  type: 'song' | 'album' | 'artist' | 'playlist';
  id: string;
  title: string;
  subtitle: string;
  artwork?: string;
  url: string;
  genre?: string;
}

