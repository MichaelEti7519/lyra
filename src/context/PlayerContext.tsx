import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Song } from '../types';
import { SONGS } from '../data/musicData';
import { audioEngine } from '../services/audioEngine';
import { useLibrary } from './LibraryContext';

interface PlayerContextType {
  currentTrack: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';
  queue: Song[];
  history: Song[];
  isExpanded: boolean;
  showLyrics: boolean;
  showQueue: boolean;
  crossfadeDuration: number;
  isCrossfading: boolean;
  sleepTimerOption: number | 'end_of_track' | null;
  sleepTimerRemaining: number | null;
  setSleepTimer: (option: number | 'end_of_track' | null) => void;
  reorderQueue: (startIndex: number, endIndex: number) => void;
  moveQueueItem: (index: number, direction: 'up' | 'down') => void;
  startSmartRadio: (seedSong?: Song) => void;
  startQuickMix: () => void;
  playTrack: (song: Song, newQueue?: Song[]) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seek: (seconds: number) => void;
  setVolume: (val: number) => void;
  toggleMute: () => void;
  toggleShuffle: (enabled?: boolean) => void;
  toggleRepeat: () => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  toggleExpanded: (val?: boolean) => void;
  toggleLyrics: (val?: boolean) => void;
  toggleQueue: (val?: boolean) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const STORAGE_KEY_RECENT = 'lyra_recent_history';
const STORAGE_KEY_VOLUME = 'lyra_player_volume';

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userPreferences, isOfflineMode, downloadedSongIds, recordTrackPlay } = useLibrary();
  const crossfadeDuration = userPreferences.crossfadeDuration ?? 0;

  const [currentTrack, setCurrentTrack] = useState<Song | null>(() => SONGS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(() => SONGS[0].duration);
  const [volume, setVolumeState] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_VOLUME);
    return saved !== null ? parseFloat(saved) : 0.8;
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [shuffle, setShuffle] = useState<boolean>(false);
  const [repeat, setRepeat] = useState<'off' | 'all' | 'one'>('off');
  const [queue, setQueue] = useState<Song[]>(() => SONGS.slice(1));
  const [history, setHistory] = useState<Song[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECENT);
      if (saved) {
        const ids: string[] = JSON.parse(saved);
        return ids.map(id => SONGS.find(s => s.id === id)).filter((s): s is Song => Boolean(s));
      }
    } catch {
      // ignore
    }
    return [SONGS[0]];
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showLyrics, setShowLyrics] = useState<boolean>(false);
  const [showQueue, setShowQueue] = useState<boolean>(false);
  const [isCrossfading, setIsCrossfading] = useState<boolean>(false);

  const tickerRef = useRef<number | null>(null);
  const crossfadeTimeoutRef = useRef<number | null>(null);
  const hasTriggeredTransitionRef = useRef<boolean>(false);
  const seekedPastCrossfadeRef = useRef<boolean>(false);

  const triggerCrossfadeIndicator = useCallback((fadeSec: number) => {
    if (crossfadeTimeoutRef.current) {
      clearTimeout(crossfadeTimeoutRef.current);
      crossfadeTimeoutRef.current = null;
    }
    if (fadeSec > 0) {
      setIsCrossfading(true);
      crossfadeTimeoutRef.current = window.setTimeout(() => {
        setIsCrossfading(false);
        crossfadeTimeoutRef.current = null;
      }, fadeSec * 1000);
    } else {
      setIsCrossfading(false);
    }
  }, []);

  // Sync volume with audioEngine
  useEffect(() => {
    audioEngine.setVolume(volume);
    localStorage.setItem(STORAGE_KEY_VOLUME, volume.toString());
  }, [volume]);

  useEffect(() => {
    audioEngine.setMuted(isMuted);
  }, [isMuted]);

  // Cleanup crossfade timeout on unmount
  useEffect(() => {
    return () => {
      if (crossfadeTimeoutRef.current) {
        clearTimeout(crossfadeTimeoutRef.current);
      }
    };
  }, []);

  // Keep page title synced with playing track
  useEffect(() => {
    if (currentTrack && isPlaying) {
      document.title = `${currentTrack.title} · ${currentTrack.artistName} — LYRA`;
    } else {
      document.title = 'LYRA — Premium Music Discovery & Streaming';
    }
  }, [currentTrack, isPlaying]);

  const recordPlayHistory = useCallback((song: Song) => {
    setHistory(prev => {
      const filtered = prev.filter(s => s.id !== song.id);
      const updated = [song, ...filtered].slice(0, 30);
      try {
        localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(updated.map(s => s.id)));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const playTrack = useCallback((song: Song, newQueue?: Song[]) => {
    const fadeSec = isPlaying && crossfadeDuration > 0 ? Math.min(crossfadeDuration, 3) : 0;
    hasTriggeredTransitionRef.current = false;
    seekedPastCrossfadeRef.current = false;

    setCurrentTrack(song);
    setDuration(song.duration);
    setCurrentTime(0);
    setIsPlaying(true);
    recordPlayHistory(song);
    recordTrackPlay(song.id);

    if (newQueue) {
      const remaining = newQueue.filter(s => s.id !== song.id);
      setQueue(remaining);
    }

    triggerCrossfadeIndicator(fadeSec);
    audioEngine.play(song, 0, undefined, fadeSec);
  }, [isPlaying, crossfadeDuration, recordPlayHistory, triggerCrossfadeIndicator]);

  const togglePlay = useCallback(() => {
    if (!currentTrack) {
      if (SONGS.length > 0) {
        playTrack(SONGS[0]);
      }
      return;
    }

    if (isPlaying) {
      if (userPreferences.vinylStopEffect) {
        audioEngine.vinylStop();
        window.setTimeout(() => {
          setIsPlaying(false);
          setIsCrossfading(false);
        }, 700);
      } else {
        audioEngine.pause();
        setIsPlaying(false);
        setIsCrossfading(false);
      }
    } else {
      audioEngine.resume();
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying, playTrack, userPreferences.vinylStopEffect]);

  const nextTrack = useCallback(() => {
    const fadeSec = isPlaying && crossfadeDuration > 0 ? crossfadeDuration : 0;
    hasTriggeredTransitionRef.current = false;
    seekedPastCrossfadeRef.current = false;

    if (repeat === 'one' && currentTrack) {
      setCurrentTime(0);
      triggerCrossfadeIndicator(fadeSec);
      audioEngine.play(currentTrack, 0, undefined, fadeSec);
      setIsPlaying(true);
      return;
    }

    if (queue.length > 0) {
      let eligibleQueue = queue;
      if (isOfflineMode) {
        const offlineMatches = queue.filter(s => downloadedSongIds.includes(s.id));
        if (offlineMatches.length > 0) {
          eligibleQueue = offlineMatches;
        }
      }

      let nextIndex = 0;
      if (shuffle) {
        nextIndex = Math.floor(Math.random() * eligibleQueue.length);
      }
      const nextSong = eligibleQueue[nextIndex];
      const newQueue = queue.filter(s => s.id !== nextSong.id);
      setCurrentTrack(nextSong);
      setDuration(nextSong.duration);
      setCurrentTime(0);
      setIsPlaying(true);
      setQueue(newQueue);
      recordPlayHistory(nextSong);
      triggerCrossfadeIndicator(fadeSec);
      audioEngine.play(nextSong, 0, undefined, fadeSec);
    } else if (repeat === 'all' && history.length > 0) {
      const restartedSong = history[history.length - 1] || SONGS[0];
      playTrack(restartedSong, SONGS);
    } else {
      // End of playback
      setIsPlaying(false);
      setCurrentTime(0);
      setIsCrossfading(false);
      audioEngine.stop();
    }
  }, [
    isPlaying,
    crossfadeDuration,
    repeat,
    currentTrack,
    queue,
    isOfflineMode,
    downloadedSongIds,
    shuffle,
    history,
    playTrack,
    recordPlayHistory,
    triggerCrossfadeIndicator
  ]);

  const prevTrack = useCallback(() => {
    const fadeSec = isPlaying && crossfadeDuration > 0 ? Math.min(crossfadeDuration, 3) : 0;
    hasTriggeredTransitionRef.current = false;
    seekedPastCrossfadeRef.current = false;

    if (currentTime > 4 && currentTrack) {
      // Seek back to start of current track
      setCurrentTime(0);
      setIsCrossfading(false);
      audioEngine.play(currentTrack, 0, undefined, 0);
      return;
    }

    if (history.length > 1) {
      // Play previous song from history
      const prevSong = history[1];
      setCurrentTrack(prevSong);
      setDuration(prevSong.duration);
      setCurrentTime(0);
      setIsPlaying(true);
      recordPlayHistory(prevSong);
      triggerCrossfadeIndicator(fadeSec);
      audioEngine.play(prevSong, 0, undefined, fadeSec);
    } else if (currentTrack) {
      setCurrentTime(0);
      setIsCrossfading(false);
      audioEngine.play(currentTrack, 0, undefined, 0);
    }
  }, [isPlaying, crossfadeDuration, currentTime, currentTrack, history, recordPlayHistory, triggerCrossfadeIndicator]);

  const seek = useCallback((seconds: number) => {
    const clamped = Math.max(0, Math.min(seconds, duration));
    hasTriggeredTransitionRef.current = false;
    seekedPastCrossfadeRef.current =
      crossfadeDuration > 0 && duration > crossfadeDuration + 2 && clamped >= duration - crossfadeDuration;

    setCurrentTime(clamped);
    setIsCrossfading(false);
    if (currentTrack) {
      audioEngine.play(currentTrack, clamped, undefined, 0);
      setIsPlaying(true);
    }
  }, [duration, crossfadeDuration, currentTrack]);

  const setVolume = useCallback((val: number) => {
    setVolumeState(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
  }, []);

  const toggleShuffle = useCallback((enabled?: boolean) => {
    setShuffle(prev => enabled ?? !prev);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeat(prev => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setQueue(prev => [...prev, song]);
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue(prev => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
  }, []);

  const toggleExpanded = useCallback((val?: boolean) => {
    setIsExpanded(prev => (val !== undefined ? val : !prev));
  }, []);

  const toggleLyrics = useCallback((val?: boolean) => {
    setShowLyrics(prev => (val !== undefined ? val : !prev));
  }, []);

  const toggleQueue = useCallback((val?: boolean) => {
    setShowQueue(prev => (val !== undefined ? val : !prev));
  }, []);

  const [sleepTimerOption, setSleepTimerOption] = useState<number | 'end_of_track' | null>(null);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState<number | null>(null);

  const setSleepTimer = useCallback((option: number | 'end_of_track' | null) => {
    setSleepTimerOption(option);
    if (typeof option === 'number') {
      setSleepTimerRemaining(option * 60);
    } else {
      setSleepTimerRemaining(null);
    }
  }, []);

  const reorderQueue = useCallback((startIndex: number, endIndex: number) => {
    setQueue(prev => {
      if (startIndex < 0 || startIndex >= prev.length || endIndex < 0 || endIndex >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const [removed] = next.splice(startIndex, 1);
      next.splice(endIndex, 0, removed);
      return next;
    });
  }, []);

  const moveQueueItem = useCallback((index: number, direction: 'up' | 'down') => {
    setQueue(prev => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
  }, []);

  const startSmartRadio = useCallback((seedSong?: Song) => {
    const seed = seedSong || currentTrack || SONGS[0];
    if (!seed) return;

    // Filter tracks with matching genre or artist or mood vibe
    const sameGenre = SONGS.filter(s => s.id !== seed.id && s.genre === seed.genre);
    const otherTracks = SONGS.filter(s => s.id !== seed.id && s.genre !== seed.genre);
    
    // Shuffle same genre first, then append other diverse tracks
    const shuffledSameGenre = [...sameGenre].sort(() => Math.random() - 0.5);
    const shuffledOthers = [...otherTracks].sort(() => Math.random() - 0.5);
    
    const radioQueue = [...shuffledSameGenre, ...shuffledOthers].slice(0, 15);
    playTrack(seed, radioQueue);
  }, [currentTrack, playTrack]);

  const startQuickMix = useCallback(() => {
    // Generate an instant curated session: picks an upbeat or atmospheric opening track
    const shuffled = [...SONGS].sort(() => Math.random() - 0.5);
    const openingTrack = shuffled[0];
    const mixQueue = shuffled.slice(1, 12);
    playTrack(openingTrack, mixQueue);
  }, [playTrack]);

  // Timer loop for time progress & sleep timer countdown
  useEffect(() => {
    if (isPlaying) {
      tickerRef.current = window.setInterval(() => {
        setCurrentTime(prev => prev + 1);

        setSleepTimerRemaining(prevRemaining => {
          if (prevRemaining === null) return null;
          if (prevRemaining <= 1) {
            // Sleep timer reached zero: stop playback smoothly
            audioEngine.pause();
            setIsPlaying(false);
            setSleepTimerOption(null);
            return null;
          }
          return prevRemaining - 1;
        });
      }, 1000);
    } else {
      if (tickerRef.current) {
        clearInterval(tickerRef.current);
        tickerRef.current = null;
      }
    }

    return () => {
      if (tickerRef.current) {
        clearInterval(tickerRef.current);
      }
    };
  }, [isPlaying]);

  // Smooth consecutive track transition & crossfade trigger
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;

    const canAutoAdvance =
      repeat === 'one' ||
      queue.length > 0 ||
      (repeat === 'all' && history.length > 0);

    const effectiveCrossfade =
      crossfadeDuration > 0 && duration > crossfadeDuration + 2 && !seekedPastCrossfadeRef.current
        ? crossfadeDuration
        : 0;

    const triggerPoint =
      canAutoAdvance && effectiveCrossfade > 0
        ? duration - effectiveCrossfade
        : duration;

    if (currentTime >= triggerPoint && !hasTriggeredTransitionRef.current) {
      hasTriggeredTransitionRef.current = true;

      // Handle Sleep Timer "End of Track" option
      if (sleepTimerOption === 'end_of_track') {
        setIsPlaying(false);
        setCurrentTime(0);
        setIsCrossfading(false);
        setSleepTimerOption(null);
        audioEngine.stop();
        return;
      }

      nextTrack();
    }
  }, [currentTime, duration, isPlaying, currentTrack, crossfadeDuration, repeat, queue.length, history.length, nextTrack, sleepTimerOption]);

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        isMuted,
        shuffle,
        repeat,
        queue,
        history,
        isExpanded,
        showLyrics,
        showQueue,
        crossfadeDuration,
        isCrossfading,
        sleepTimerOption,
        sleepTimerRemaining,
        setSleepTimer,
        reorderQueue,
        moveQueueItem,
        startSmartRadio,
        startQuickMix,
        playTrack,
        togglePlay,
        nextTrack,
        prevTrack,
        seek,
        setVolume,
        toggleMute,
        toggleShuffle,
        toggleRepeat,
        addToQueue,
        removeFromQueue,
        clearQueue,
        toggleExpanded,
        toggleLyrics,
        toggleQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = (): PlayerContextType => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
