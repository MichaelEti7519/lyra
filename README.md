# LYRA

LYRA is a responsive music discovery and playback interface built with React and TypeScript. It combines a curated demo catalog, local library and playlist features, a customizable listening interface, and a browser-based audio player.

The current project is a **front-end-first prototype**, not a production streaming service. It has no user accounts, hosted database, subscription system, ad-supported catalog, or authorized integrations with Spotify, Apple Music, or YouTube Music. Most catalog data is bundled with the app, and some external-service import controls currently create demo data rather than synchronizing with those services.

## Contents

- [Product overview](#product-overview)
- [Features](#features)
- [UI and navigation](#ui-and-navigation)
- [How the application works](#how-the-application-works)
- [Data, backend, and integrations](#data-backend-and-integrations)
- [Technology](#technology)
- [Run locally](#run-locally)
- [Build and deploy](#build-and-deploy)
- [Using LYRA](#using-lyra)
- [Known limitations](#known-limitations)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [License and content](#license-and-content)

## Product overview

LYRA is designed as a personal listening workspace: the catalog and player are surrounded by tools for discovering tracks, organizing a local library, and tuning the visual and audio experience. The interface adapts from a desktop sidebar and player controls to a compact mobile navigation and player.

The application currently runs without the optional Express API because the React app uses catalog fixtures bundled in `src/data/musicData.ts`. User-facing library data and preferences are stored in the browser. Audio playback uses browser audio capabilities and the demo audio URLs included with catalog entries.

## Features

### Music discovery and library

- Home dashboard with featured content, recommendations, recent listening, and configurable sections.
- Discover view with genre browsing and curated selections.
- Search across tracks, artists, albums, playlists, and podcast episodes in the bundled catalog.
- Artist, album, and playlist detail views.
- Like tracks, save albums, follow artists, and create, rename, and manage playlists.
- Recent searches and listening history stored locally.
- Add tracks to a queue, reorder queue items, shuffle, repeat, and start a generated radio or quick mix.

### Player

- Persistent compact player with play/pause, previous/next, seek, volume, shuffle, and queue controls.
- Expanded now-playing experience with artwork, lyrics, visualizers, and selectable deck designs.
- On desktop, an optional lyrics panel can be opened beside the compact player. Timed lyric lines can be selected to seek when timing data is available.
- Deck designs: Modern, Vinyl, Cassette, CD, and Winamp-inspired.
- Visualizer styles: Bars, Wave, Circle, and Minimal. The compact player also supports Bars, Wave, Vinyl, and Particles styles.
- Playback speed, EQ presets, crossfade, and an optional vinyl-style stop effect.
- Browser audio playback with Web Audio synthesis as a fallback when a track URL cannot be played.

### Customization Studio

The Customization Studio is organized into Appearance, Player, Audio, Home screen, and Reset categories. Preferences are saved automatically on the current device.

- Light, dark, and OLED-black themes.
- Accent palettes and a custom accent color.
- Sans, serif, and monospace font choices.
- Experience presets: Midnight, Cassette, Cyber, and Paper.
- Optional reactive background and film-grain treatments.
- Player deck, visualizer, lyric presentation, and compact-player visualizer settings.
- Playback speed, sound presets, vinyl stop effect, and crossfade duration.
- Enable or disable dashboard sections and move them up or down with the provided controls.
- Reset appearance, audio, player, or dashboard settings independently.

### Local files, downloads, and installability

- Select a local audio file for playback in the current browser session.
- Cache supported catalog audio for offline playback using IndexedDB and Cache Storage.
- Toggle offline mode to limit playback to tracks marked as downloaded.
- Install the web app where the browser supports the PWA install prompt.
- A production service worker caches the application shell, images, and eligible audio responses.

### Sharing

- Share catalog entities using the app's share UI.
- Create a styled Vibe Card with track artwork and editable quote text.
- Use the browser's Web Share API where available, or copy text to the clipboard.

## UI and navigation

### Desktop

At medium and larger viewport sizes, LYRA uses a persistent left sidebar for primary navigation and library shortcuts. The top header contains global search and account/settings access. The main view occupies the remaining space, with the compact player fixed along the bottom. The expanded player, queue, and share/playlist dialogs are layered over the app shell.

### Mobile

On small screens, the sidebar is replaced by a five-item bottom navigation for Home, Discover, Search, Podcasts, and Library. A compact mobile player sits above the navigation. Account and secondary navigation are available through the mobile drawer.

### Main views

| View | Purpose |
|---|---|
| Home | Featured music, recommendations, podcasts, and listening history |
| Discover | Browse genres and curated discovery content |
| Search | Search the local catalog and filter by content type |
| Library | Browse all music, liked tracks, downloads, playlists, albums, and followed artists |
| Artist | Artist information, popular tracks, albums, and related artists |
| Album | Album details and track list |
| Playlist | Playlist details and track controls |
| Podcasts | Podcast-focused home content |
| Settings | Local profile summary, app preferences, offline controls, and storage actions |
| Customization | Visual, player, audio, and dashboard configuration |

Navigation is coordinated by `activeView` state in `src/App.tsx`; it is not currently implemented with a URL router. Most screens therefore do not have their own shareable browser route.

### Interaction and accessibility

The interface uses semantic buttons, labels, selected states, and dialog roles in interactive areas. The app respects the operating system's reduced-motion preference through Motion's `MotionConfig`. Keyboard support includes:

| Shortcut | Action |
|---|---|
| `Space` | Play or pause when focus is not in a text field or an interactive control |
| `/` | Focus search on desktop, or open the Search view on narrow screens |
| `Ctrl+K` / `Cmd+K` | Focus search on desktop, or open the Search view on narrow screens |
| `Escape` | Close the topmost supported surface, such as the expanded player or queue |

## How the application works

### Application startup

`src/main.tsx` mounts the React application and imports the global stylesheet. It registers the service worker only in production builds. `src/App.tsx` wraps the application in the library and player contexts, then renders the active screen alongside shared navigation, player controls, and dialogs.

### State and persistence

The app uses React Context rather than a separate state-management library:

- **`LibraryContext`** owns likes, saved albums, followed artists, user playlists, preferences, downloads, offline mode, local-file metadata, and recommendation inputs.
- **`PlayerContext`** owns the current track, playback status, queue, history, shuffle/repeat, seek position, volume, crossfade transitions, lyrics visibility, and sleep timer.

Most library preferences and identifiers are persisted in `localStorage`. Cached audio blobs are stored in IndexedDB; the service worker may also store audio and images in Cache Storage. This is browser/device-local persistence, not account synchronization. Clearing site data or using another browser/device will not transfer the library.

### Catalog and recommendations

The primary demo catalog is defined in `src/data/musicData.ts` and imported directly by page components. Search and recommendation sections currently filter and rank this local fixture data; they do not call a live recommendation service. Some artist metrics, biographies, and catalog descriptions are sample metadata and should not be treated as verified live statistics.

### Audio playback

`src/context/PlayerContext.tsx` coordinates player state and calls the singleton `audioEngine` in `src/services/audioEngine.ts`.

1. Selecting a track updates the current track, queue/history state, and playback UI.
2. The audio engine asks `audioCacheService` for a cached blob URL when possible, otherwise it uses the track's configured audio URL.
3. The engine attempts playback through an HTML audio element.
4. If that playback cannot start, the engine can synthesize a simple musical fallback using Web Audio oscillators and the track's tone metadata.
5. Crossfade transitions and the vinyl stop effect are coordinated by the player and audio engine.

Audio processing is not identical for every playback source: the synthesized fallback uses the Web Audio node chain, while ordinary HTML audio playback is controlled through its audio element. In the current implementation, EQ and analyser-driven visualizations should not be assumed to process or accurately represent every external audio URL.

Browsers require a user gesture before audio can start in many situations. Availability of audio URLs, autoplay behavior, cross-origin policies, and device storage limits can also affect playback and downloads.

### Offline and PWA behavior

`src/services/audioCache.ts` stores downloaded audio blobs in IndexedDB and can place responses in Cache Storage. `public/sw.js` caches the application shell and handles eligible image/audio requests. The PWA service worker is registered only in production.

Offline mode is not a catalog download mechanism by itself: tracks must have been cached successfully beforehand. Download status and cached bytes are separate concerns, and browser eviction or storage restrictions may remove cached content. The demo catalog's initial local UI state should not be interpreted as proof that audio has already been cached on the device.

## Data, backend, and integrations

### Current frontend data flow

The React UI currently reads the bundled catalog directly from `src/data/musicData.ts`. `src/services/api.ts` defines HTTP helpers for catalog endpoints and fallback data, but it is not currently imported by the application screens. The running UI therefore does not depend on the Express service.

### Express API scaffold

The repository includes `server.js` and `api/data.json`. The Express file defines read-only handlers for:

| Method and path | Purpose |
|---|---|
| `GET /tracks` | Return tracks |
| `GET /tracks/:id` | Return a track by ID |
| `GET /albums` | Return albums |
| `GET /albums/:id` | Return an album by ID |
| `GET /artists` | Return artists |
| `GET /artists/:id` | Return an artist by ID |
| `GET /playlists` | Return playlists |
| `GET /playlists/:id` | Return a playlist by ID |
| `GET /search?q=...` | Search tracks, artists, and albums |
| `/audio/*` | Serve files from a local `audio` directory if present |

**The backend is incomplete:** `server.js` currently defines a `PORT` value but does not call `app.listen()`, so it does not start an HTTP server as checked in. The front end does not currently consume these routes. Treat the API as a starting scaffold, not a working production backend. The JSON catalog is also separate from the app's bundled TypeScript catalog and may not contain equivalent data.

There is no database, authentication, user account service, upload service, or production API deployment configuration in this repository. A production backend would need explicit decisions about persistence, identity, authorization, catalog rights, provider APIs, and operational security.

### External music services

There is no authorized Spotify, Apple Music, YouTube Music, or Boomplay streaming integration. The playlist URL import helper currently creates a local demo playlist with hard-coded sample tracks; it does not authenticate with a provider, fetch a real playlist, or stream provider audio. LYRA does not bypass provider ads, subscriptions, or playback restrictions.

## Technology

| Area | Technology |
|---|---|
| UI | React 19, TypeScript |
| Development/build | Vite 8 |
| Styling | Tailwind CSS 4 and project CSS custom properties |
| Animation | Motion (`motion/react`) |
| Icons | Lucide React |
| Audio | HTML audio and Web Audio API |
| Browser persistence | `localStorage`, IndexedDB, Cache Storage |
| Optional API scaffold | Node.js, Express, CORS |
| PWA | Web App Manifest and Service Worker |

## Run locally

### Requirements

- Node.js supported by the installed Vite 8 release (Node.js 20.19+ or 22.12+).
- npm.

### Install and start the frontend

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:3000`). No backend service or environment file is required for the bundled-catalog frontend.

### Type-check and build

```bash
npm run lint
npm run build
```

`npm run lint` runs the TypeScript compiler with `--noEmit`. `npm run build` creates the production site in `dist/`.

Preview a production build locally:

```bash
npm run preview
```

The service worker is registered in production, so use the preview server or a deployed HTTPS site to check PWA behavior. Browser support and secure-context requirements apply.

### API scaffold

The package has an `api` script (`npm run api`), but the checked-in `server.js` does not currently call `app.listen()`. It will not provide a usable API until the server startup and API integration are completed. The frontend works independently through its bundled catalog.

## Build and deploy

The Vite build outputs a static frontend in `dist/`, suitable for static hosting that supports SPA fallback to `index.html`. Configure the host to serve the app over HTTPS in production, especially for service workers, installability, and browser media/storage APIs.

The Express scaffold is not part of the Vite production build and is not ready to deploy as an API. If adding a real backend, deploy it separately or explicitly configure a hosting platform to run both services; also configure `VITE_API_BASE_URL` only after connecting the UI to the API.

## Using LYRA

1. Open the Home view and select a track or use Search/Discover to find one.
2. Use the bottom player to play, pause, skip, seek, adjust volume, shuffle, or open the queue.
3. Open the expanded player for deck styles, lyrics, and visualizer controls.
4. Use Library to like tracks, save albums, create playlists, and manage downloads.
5. Open Settings → Customization Studio to change appearance, player behavior, sound preferences, and dashboard layout. Changes save automatically on the current device.
6. To use a local audio file, use the app's local-file import control where available. Local file playback is browser-session based; the file itself is not uploaded to a LYRA server.
7. For offline playback, download supported catalog tracks while online, wait for the download to finish, then enable Offline mode. Confirm that the track is available in Downloads before relying on it offline.

## Known limitations

- This is a prototype with local/demo catalog data, not a commercial streaming service.
- The UI is not backed by a user database or synced account.
- The Express API is incomplete and not connected to the UI.
- External playlist import is placeholder behavior, not a provider integration.
- Local-file metadata may be remembered, but the selected file bytes are not uploaded or persisted as a managed cloud asset.
- Offline downloads depend on browser storage, successful network fetches, and supported catalog audio URLs.
- Some catalog copy, popularity metrics, podcast entries, and recommendation results are fixtures.
- Playback, EQ, visualizers, and crossfade behavior depend on the source type and browser capabilities.
- There is no automated test script currently defined in `package.json`; the provided `lint` script is a TypeScript check.

## Project structure

```text
lyra/
├── api/
│   └── data.json                  # Separate sample data for the API scaffold
├── public/
│   ├── icons/                     # PWA icons
│   ├── manifest.json              # Install metadata
│   └── sw.js                      # Offline shell and media caching
├── src/
│   ├── assets/                    # Bundled artwork
│   ├── components/
│   │   ├── common/                # Track rows, cards, and dialogs
│   │   ├── layout/                # Sidebar, header, mobile navigation/drawer
│   │   ├── player/                # Mini/expanded players, lyrics, decks, visualizers
│   │   ├── react-bits/            # Reusable animated visual components
│   │   └── ui/                    # Shared UI primitives
│   ├── context/
│   │   ├── LibraryContext.tsx     # Library, preferences, local persistence
│   │   └── PlayerContext.tsx      # Playback and queue state
│   ├── data/
│   │   └── musicData.ts           # Bundled demo catalog and metadata
│   ├── pages/                     # Home, search, library, detail, settings views
│   ├── services/
│   │   ├── api.ts                 # API client scaffold with fixture fallbacks
│   │   ├── audioCache.ts          # IndexedDB and Cache Storage audio cache
│   │   ├── audioEngine.ts         # Browser audio playback and synthesis fallback
│   │   └── pwa.ts                 # Service worker and install prompt handling
│   ├── types/                     # Shared domain and UI types
│   ├── utils/                     # Formatting and class-name helpers
│   ├── App.tsx                    # App shell and view coordination
│   ├── index.css                  # Global design tokens and styles
│   └── main.tsx                   # React entry point
├── server.js                      # Incomplete Express API scaffold
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Contributing

When extending LYRA, keep the front-end catalog types in `src/types/` consistent with the bundled data and any future API contract. Prefer updating shared components and design tokens over duplicating styles. New provider integrations should use official APIs and follow each provider's licensing, authentication, playback, and branding requirements.

Before submitting changes, run:

```bash
npm run lint
npm run build
```

## License and content

There is no `LICENSE` file in the repository at present, so the software's redistribution license is not specified here. Verify the rights and attribution requirements for all artwork, metadata, and audio sources before publishing or redistributing the app. A working demo URL does not imply that a recording is licensed for commercial streaming.
