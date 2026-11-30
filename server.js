import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'api', 'data.json'), 'utf-8'));

const app = express();
app.use(cors());
app.use(express.json());

// Serve local audio files (drop your CC .mp3s in /audio)
app.use('/audio', express.static(path.join(__dirname, 'audio')));

app.get('/tracks', (_req, res) => res.json(DATA.tracks));

app.get('/tracks/:id', (req, res) => {
  const track = DATA.tracks.find((t) => t.id === req.params.id);
  if (!track) return res.status(404).json({ error: 'Track not found' });
  res.json(track);
});

app.get('/albums', (_req, res) => res.json(DATA.albums));

app.get('/albums/:id', (req, res) => {
  const album = DATA.albums.find((a) => a.id === req.params.id);
  if (!album) return res.status(404).json({ error: 'Album not found' });
  res.json(album);
});

app.get('/artists', (_req, res) => res.json(DATA.artists));

app.get('/artists/:id', (req, res) => {
  const artist = DATA.artists.find((a) => a.id === req.params.id);
  if (!artist) return res.status(404).json({ error: 'Artist not found' });
  res.json(artist);
});

app.get('/playlists', (_req, res) => res.json(DATA.playlists));

app.get('/playlists/:id', (req, res) => {
  const pl = DATA.playlists.find((p) => p.id === req.params.id);
  if (!pl) return res.status(404).json({ error: 'Playlist not found' });
  res.json(pl);
});

app.get('/search', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase().trim();
  if (!q) return res.json({ tracks: [], artists: [], albums: [] });
  const has = (s) => s?.toLowerCase().includes(q);
  res.json({
    tracks: DATA.tracks.filter((t) => has(t.title) || has(t.artistName)),
    artists: DATA.artists.filter((a) => has(a.name)),
    albums: DATA.albums.filter((a) => has(a.title))
  });
});

const PORT = process.env.PORT || 4000;
