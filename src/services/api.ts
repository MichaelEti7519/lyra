import type { Song, Album, Artist, Playlist } from '../types';
import { SONGS, ALBUMS, ARTISTS, PLAYLISTS } from '../data/musicData';

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

/**
 * Each call automatically falls back to the bundled mock data
 * when the API is unreachable — so the app never breaks offline.
 */
export const api = {
  tracks: () => get<Song[]>('/tracks').catch(() => SONGS),
  track: (id: string) => get<Song>(`/tracks/${id}`).catch(() => SONGS.find((s) => s.id === id)!),
  albums: () => get<Album[]>('/albums').catch(() => ALBUMS),
  album: (id: string) => get<Album>(`/albums/${id}`).catch(() => ALBUMS.find((a) => a.id === id)!),
  artists: () => get<Artist[]>('/artists').catch(() => ARTISTS),
  artist: (id: string) => get<Artist>(`/artists/${id}`).catch(() => ARTISTS.find((a) => a.id === id)!),
  playlists: () => get<Playlist[]>('/playlists').catch(() => PLAYLISTS),
  playlist: (id: string) => get<Playlist>(`/playlists/${id}`).catch(() => PLAYLISTS.find((p) => p.id === id) || null),
};