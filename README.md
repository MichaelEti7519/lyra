# LYRA — Next-Generation Offline-First Music Streaming & Customization PWA

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4.0-38bdf8.svg)](https://tailwindcss.com/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-DSP-purple.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline_First-success.svg)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> **LYRA** is an open, high-fidelity progressive web application (PWA) designed for seamless music discovery, real-time digital signal processing (DSP), offline audio playback, and deep aesthetic customization. Built from the ground up to eliminate paywalls, intrusive trackers, and online dependencies.

---

## Architecture Overview

LYRA operates as a client-side, offline-first application leveraging the modern Web Audio API pipeline, browser storage APIs (Cache API and IndexedDB), and service workers.

```mermaid
flowchart TD
    subgraph UI ["Presentation Layer (React 19 + Tailwind v4 + Motion)"]
        Nav[Sidebar / Mobile Nav]
        Views[Home / Discover / Search / Library / Studio]
        Player[MiniPlayer / Expanded Player / Retro Deck]
        Modal[Vibe Card Modal / Share / Playlist]
    end

    subgraph State ["State Management Layer (React Context)"]
        LC[LibraryContext\n- Downloads & Playlists\n- Likes & History\n- User Preferences & Theme]
        PC[PlayerContext\n- Queue & Shuffling\n- Playback Transport\n- Crossfade & Sleep Timer]
    end

    subgraph AudioEngine ["DSP & Playback Engine (Web Audio API)"]
        AudioTag[HTMLAudioElement]
        SrcNode[MediaElementAudioSourceNode]
        Gain[Master GainNode]
        EQ[3-Band Parametric EQ\nLowShelf | Peaking | HighShelf]
        Comp[DynamicsCompressorNode]
        Analyser[AnalyserNode\nTime & Frequency Domain]
        Dest[AudioDestinationNode (Speakers)]
    end

    subgraph Offline ["Persistence & Offline Services"]
        SW[Service Worker\nCacheFirst for Audio Assets]
        Cache[Cache API (Audio & Artwork)]
        IDB[localStorage & IndexedDB\nMetadata & User Config]
    end

    UI --> State
    State --> AudioEngine
    AudioEngine --> Dest
    State --> Offline
    SW --> Cache
    AudioTag -.->|Streams Buffer| SrcNode
    SrcNode --> Gain --> EQ --> Comp --> Analyser --> Dest
```

---

## Core Capabilities

### 1. Web Audio Processing & Digital Signal Processing (DSP)
LYRA does not rely on static HTML audio playback. Every track passes through an integrated Web Audio graph:
* **Parametric 3-Band Equalizer**: Dedicated `BiquadFilterNode` instances (`lowshelf` at 320Hz, `peaking` at 1000Hz with Q=1.0, and `highshelf` at 3200Hz) allowing realtime tone shaping.
* **Audio Mood Presets**:
  * **Flat**: Transparent, unaltered reference monitoring.
  * **Late Night Drive**: Boosted sub-bass (+4dB), recessed highs (-3dB) to prevent listening fatigue.
  * **Lo-Fi Study**: Warm muffled band-pass feel (+5dB low, -1dB mid, -6dB high).
  * **Bass Boost**: Deep punch (+7dB low, +1dB mid, flat treble).
  * **Vocal Air**: Enhanced vocal intelligibility (-2dB low, +4dB mid, +6dB high).
* **Speed & Pitch Scaling**: Realtime playback rate multiplier variable between `0.75×` (Slowed + Reverb feel) and `1.50×` (Nightcore feel).
* **Turntable Vinyl Stop Simulation**: An automated deceleration routine that simultaneously ramps down playback rate and master gain over 700ms using linear decay intervals.
* **Adjustable Crossfading**: Dynamic volume curve fading between consecutive tracks (0s to 12s) to ensure gapless transitions.

### 2. High-Performance Real-Time Visualizers
Using a decoupled `requestAnimationFrame` loop, LYRA samples the `AnalyserNode` frequency and time-domain byte arrays with zero main-thread jank:
* **Gradient Bars**: Fast Fourier Transform (FFT) amplitude spectrum rendered with rounded heads and dynamic color gradients.
* **Continuous Waveform**: Oscilloscope time-domain wave render with anti-aliased path drawing.
* **Radial Circle Spikes**: Polar coordinate audio reactivity centered in the viewport.
* **Minimal Line**: Subdued centerline pulse for distraction-free listening.

### 3. Retro Deck Modes (Now Playing Screen)
Transform the expanded player into tactile audio playback equipment:
* **Modern**: Clean, high-resolution album artwork with ambient glow.
* **Vinyl (33 RPM)**: High-detail vinyl disc with groove reflections, spinning center label, and tonearm needle engagement.
* **Cassette Tape**: Dual rotating tape spools with physical cassette housing and cutout window.
* **Compact Disc (CD)**: Iridescent rainbow gradient reflections rotating in real time.
* **Winamp Retro Skin**: Nostalgic 90s terminal skin featuring green LCD track readouts and retro level meters.

### 4. Comprehensive Customization Studio
Accessible from `/customization` or the global navigation:
* **Display Themes**: Standard Light, Cinematic Dark, and Pure `#000000` OLED Black.
* **Theme Palettes**: 6 curated color schemes (`Purple`, `Emerald`, `Amber`, `Cyan`, `Rose`, `Monochrome`) alongside a custom hex color picker.
* **Typography**: Switch the entire interface between `Sans-serif`, `Serif`, and `Space Mono`.
* **Atmospheric Polish**: SVG film-grain texture overlay and reactive backgrounds that softly wash the canvas based on current album art hues.
* **Reorderable Dashboard**: Drag-and-drop / arrow reordering and section visibility toggling for all home screen modules (Spotlight, Made For You, Because You Listened, Podcasts, Jump Back In, Playlists, Artists).

### 5. Social & Shareable Vibe Cards
Turn any song or lyric snippet into a styled story card:
* 6 artistic card themes (Obsidian, Violet Dusk, Sunset Glow, Cyber Teal, Neon Rose, Clean Minimal).
* Custom lyric quotes, artist attribution, and album artwork framing.
* One-click export to system share via the Web Share API or PNG/clipboard copy fallback.

### 6. PWA & Offline Engine
* **Installable**: Full Progressive Web App manifest configured with standalone windowing for iOS, Android, macOS, and Windows.
* **Offline Audio Caching**: Downloads full audio buffers and artwork into the browser's Cache Storage.
* **Offline Mode Toggle**: Force offline listening with instant visual feedback and zero network consumption.
* **Storage Telemetry**: Real-time storage consumption calculation with batch cache-purging utilities.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Runtime & Language** | React 19, TypeScript 5.7 (strict mode), ESNext |
| **Build System** | Vite 6, Rollup |
| **Styling & Design System** | Tailwind CSS v4, CSS Custom Properties (`@theme inline`) |
| **Animation & Micro-interactions** | `motion/react` (Framer Motion), CSS hardware-accelerated transforms |
| **Audio Processing** | Web Audio API (`AudioContext`, `BiquadFilterNode`, `AnalyserNode`, `GainNode`) |
| **PWA & Offline** | Service Worker API, Cache API, Web App Manifest |
| **Icons & Media** | Lucide React |

---

## Directory Structure

```text
lyra/
├── public/
│   ├── favicon.svg              # Vector brand favicon
│   ├── manifest.json            # PWA manifest metadata
│   └── sw.js                    # Service worker cache strategy
├── src/
│   ├── components/
│   │   ├── common/              # Shared UI (TrackRow, ArtistCard, ShareModal, VibeCardModal)
│   │   ├── layout/              # Nav bars (Sidebar, TopHeader, MobileNav, MobileSideDrawer)
│   │   ├── player/              # Playback UI (MiniPlayer, ExpandedPlayer, RetroDeck, LiveVisualizer)
│   │   ├── react-bits/          # High-performance visual effects (SpotlightCard, Aurora, Magnet)
│   │   └── ui/                  # Primitives (Button, Switch, Menu, SectionHeader)
│   ├── context/
│   │   ├── LibraryContext.tsx   # Library collections, downloads, preferences & DOM theme injection
│   │   └── PlayerContext.tsx    # Transport state, queue, crossfade, history & sleep timer
│   ├── data/
│   │   └── musicData.ts         # High-fidelity metadata for tracks, albums, artists & podcasts
│   ├── pages/
│   │   ├── AlbumPage.tsx        # Album detail view and tracklist
│   │   ├── ArtistPage.tsx       # Artist discography, bio & monthly listeners
│   │   ├── CustomizationPage.tsx# Customization Studio (Theming, Audio DSP, Deck & Dashboard layout)
│   │   ├── DiscoverPage.tsx     # Genre explorer & trending picks
│   │   ├── HomePage.tsx         # Personalized algorithmically-arranged dashboard
│   │   ├── LibraryPage.tsx      # User playlists, liked tracks & downloads manager
│   │   ├── PlaylistPage.tsx     # Playlist curator view
│   │   ├── ProfileSettingsPage.tsx # Account, storage quotas, and streaming quality
│   │   └── SearchPage.tsx       # Real-time search filter across catalog
│   ├── services/
│   │   ├── audioEngine.ts       # Singleton Web Audio DSP graph manager
│   │   └── pwa.ts               # PWA registration, install prompt lifecycle & network hooks
│   ├── types/
│   │   └── index.ts             # Strict TypeScript definitions & domain interfaces
│   ├── utils/
│   │   ├── cn.ts                # clsx + tailwind-merge helper
│   │   └── formatters.ts        # Duration, play count & date formatters
│   ├── App.tsx                  # Root shell, routing coordinator & global keyboard shortcuts
│   ├── index.css                # Tailwind v4 theme definitions, palettes & OLED overrides
│   └── main.tsx                 # Application entry point
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
* **Node.js**: `v18.0.0` or higher
* **Package Manager**: `npm` (v9+) or `pnpm` (v8+)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/lyra.git
   cd lyra
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```
   Navigate to `http://localhost:5173` in your browser.

4. **Verify TypeScript compilation**:
   ```bash
   npx tsc --noEmit
   ```

---

## Production Build & Deployment

To generate an optimized, tree-shaken static production bundle:

```bash
npm run build
```

Preview the production build locally:
```bash
npm run preview
```

### Deployment Targets
The output inside `dist/` is 100% static and ready to be hosted on any static CDN or edge platform:
* **Vercel**: Deploy directly (`vercel deploy --prod`)
* **Netlify**: Deploy directory `dist` (`netlify deploy --prod --dir=dist`)
* **Cloudflare Pages**: Link repository with build command `npm run build` and output directory `dist`
* **GitHub Pages**: Deploy `dist/` via GitHub Actions workflow

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| <kbd>Space</kbd> | Toggle Play / Pause |
| <kbd>/</kbd> or <kbd>Ctrl</kbd> + <kbd>K</kbd> | Focus global catalog search |
| <kbd>Esc</kbd> | Dismiss full-screen player, queue drawer, or active modal |

---

## Design Principles

1. **Zero Layout Shift & Micro-Jank**: High frame-rate transitions driven by CSS transitions and GPU-accelerated motion.
2. **Accessible Semantics**: High-contrast states, full ARIA roles (`role="dialog"`, `aria-label`, `aria-pressed`), and screen-reader compliant labeling.
3. **Privacy by Design**: Zero analytics, zero ad beacons, zero third-party cookies. All preferences and downloaded media live strictly in user-controlled browser storage.

---

## License

This project is open-source and released under the [MIT License](LICENSE).
