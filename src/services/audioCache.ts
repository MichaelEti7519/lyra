/**
 * LYRA High-Performance Offline Audio Cache Service
 *
 * Uses a hybrid IndexedDB + CacheStorage architecture:
 * 1. IndexedDB: Stores raw audio Blobs to produce instant blob: URLs that
 *    bypass all Range-request & Safari mobile audio caching quirks.
 * 2. CacheStorage (Service Worker): Caches the HTTP Request/Response for
 *    transparent offline fetch() interception.
 */

import { Song } from '../types';

const DB_NAME = 'lyra_audio_store';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';
const CACHE_NAME = 'lyra-v1-audio';

interface StoredTrackRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  size: number;
  timestamp: number;
}

class AudioCacheService {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private blobUrlMap = new Map<string, string>();
  private activeDownloads = new Set<string>();
  private downloadListeners = new Set<(songId: string, isDownloading: boolean) => void>();

  constructor() {
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      this.initDB();
    }
  }

  private initDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  public isDownloading(songId: string): boolean {
    return this.activeDownloads.has(songId);
  }

  public subscribeDownloads(callback: (songId: string, isDownloading: boolean) => void): () => void {
    this.downloadListeners.add(callback);
    return () => this.downloadListeners.delete(callback);
  }

  private setDownloading(songId: string, state: boolean) {
    if (state) {
      this.activeDownloads.add(songId);
    } else {
      this.activeDownloads.delete(songId);
    }
    this.downloadListeners.forEach(listener => listener(songId, state));
  }

  /**
   * Downloads and caches the real audio stream for offline playback.
   */
  public async cacheTrack(song: Song): Promise<boolean> {
    if (!song.audioUrl) {
      console.warn(`[AudioCache] Song ${song.title} has no audioUrl`);
      return false;
    }

    this.setDownloading(song.id, true);

    try {
      // 1. Fetch the audio binary stream
      const response = await fetch(song.audioUrl, {
        headers: { Accept: 'audio/*, */*' }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch audio stream: ${response.statusText}`);
      }

      // Clone response for CacheStorage
      const responseToCache = response.clone();
      const blob = await response.blob();

      // 2. Persist blob in IndexedDB
      const db = await this.initDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const record: StoredTrackRecord = {
          id: song.id,
          blob,
          mimeType: blob.type || 'audio/mpeg',
          size: blob.size,
          timestamp: Date.now()
        };

        const req = store.put(record);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });

      // 3. Put into Service Worker CacheStorage
      if ('caches' in window) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(song.audioUrl, responseToCache);
        } catch (e) {
          console.warn('[AudioCache] CacheStorage put error (IndexedDB blob preserved):', e);
        }
      }

      // 4. Pre-create a blob URL
      const blobUrl = URL.createObjectURL(blob);
      this.blobUrlMap.set(song.id, blobUrl);

      console.log(`[AudioCache] Successfully cached: "${song.title}" (${(blob.size / 1024 / 1024).toFixed(2)} MB)`);
      return true;
    } catch (error) {
      console.error(`[AudioCache] Download failed for "${song.title}":`, error);
      return false;
    } finally {
      this.setDownloading(song.id, false);
    }
  }

  /**
   * Retrieves a high-performance local blob: URL for offline playback.
   */
  public async getPlaybackUrl(song: Song): Promise<string> {
    // 1. Check in-memory object URL cache
    const existing = this.blobUrlMap.get(song.id);
    if (existing) return existing;

    // 2. Check IndexedDB
    try {
      const db = await this.initDB();
      const record = await new Promise<StoredTrackRecord | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(song.id);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });

      if (record && record.blob) {
        const blobUrl = URL.createObjectURL(record.blob);
        this.blobUrlMap.set(song.id, blobUrl);
        return blobUrl;
      }
    } catch (e) {
      console.warn('[AudioCache] Failed to read from IndexedDB:', e);
    }

    // 3. Fallback to normal URL (stream live or via SW cache)
    return song.audioUrl || '';
  }

  /**
   * Deletes a cached track and reclaims device storage.
   */
  public async removeTrack(songId: string, audioUrl?: string): Promise<void> {
    // Revoke memory URL
    const existingUrl = this.blobUrlMap.get(songId);
    if (existingUrl) {
      URL.revokeObjectURL(existingUrl);
      this.blobUrlMap.delete(songId);
    }

    // Remove from IndexedDB
    try {
      const db = await this.initDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(songId);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.error('[AudioCache] Failed to delete from IndexedDB:', e);
    }

    // Remove from CacheStorage
    if (audioUrl && 'caches' in window) {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.delete(audioUrl);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Checks whether a track exists in local storage.
   */
  public async isTrackCached(songId: string): Promise<boolean> {
    try {
      const db = await this.initDB();
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.count(songId);
        req.onsuccess = () => resolve(req.result > 0);
        req.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  }

  /**
   * Clears all offline downloaded music.
   */
  public async clearAll(): Promise<void> {
    this.blobUrlMap.forEach(url => URL.revokeObjectURL(url));
    this.blobUrlMap.clear();

    try {
      const db = await this.initDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.error('[AudioCache] Error clearing IndexedDB:', e);
    }

    if ('caches' in window) {
      try {
        await caches.delete(CACHE_NAME);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Calculates total offline storage bytes used on device.
   */
  public async getStorageUsage(): Promise<{ totalBytes: number; formatted: string; trackCount: number }> {
    try {
      const db = await this.initDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.openCursor();
        let totalBytes = 0;
        let count = 0;

        req.onsuccess = (e) => {
          const cursor = (e.target as IDBRequest).result as IDBCursorWithValue;
          if (cursor) {
            const val = cursor.value as StoredTrackRecord;
            totalBytes += val.size || 0;
            count++;
            cursor.continue();
          } else {
            resolve({
              totalBytes,
              formatted: this.formatBytes(totalBytes),
              trackCount: count
            });
          }
        };

        req.onerror = () => resolve({ totalBytes: 0, formatted: '0 MB', trackCount: 0 });
      });
    } catch {
      return { totalBytes: 0, formatted: '0 MB', trackCount: 0 };
    }
  }

  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${mb.toFixed(1)} MB`;
  }
}

export const audioCacheService = new AudioCacheService();
