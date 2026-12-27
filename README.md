# nori

Premium iOS-inspired music streaming web application built with React, TypeScript, Framer Motion, and Vanilla CSS using Apple Music's iOS 26/27 Liquid Glass navigation model and clean, glow-free surfaces.

## Features

- **Live Music Catalog & Streaming (`x8rr/cherri-v3` sources):** Connects to `cherri-v3`'s HiFi/Monochrome Tidal mirror pool (`src/config/music-sources.json` & `src/services/cherriMusic.ts`) for live search, curated editorial playlists, album & artist pages, recommendations, and direct audio streaming (with quality selection and automatic offline synth fallback + local MP3/WAV/M4A file import).
- **Real-Time Synchronized Lyrics:** Fetches LRC synced lyrics via LRCLIB and renders word-by-word timestamped highlighting, auto-scroll, and tap-to-seek.
- **Full-Screen Now Playing & Persistent Mini-Player:** Framer Motion shared-element (`layoutId`) transitions, swipe-down dismiss, swipe-left/right track skipping on the floating Liquid Glass mini-player, interactive scrubbing/volume, playback queue & history, and AirPlay-style output selection.
- **Complete Navigation:** Splash & taste onboarding, Home, New (3-row charts), Radio, live Search, Library (Playlists, Artists, Albums, Songs, Favorites, Downloaded, Recently Played), Album Detail, full-bleed Artist Profile, Create Playlist sheet, Context Menu, and Profile/Audio Settings (Dark/Light/System, Lossless quality tiers, live Web Audio EQ, Crossfade, Reduce Motion, Reduce Transparency).

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
