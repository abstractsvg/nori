export type AudioQualityTier = 'high-efficiency' | 'high-quality' | 'lossless' | 'hi-res';

export type EQPreset = 'off' | 'late-night' | 'bass-booster' | 'vocal-clarity' | 'acoustic';

export type RepeatMode = 'off' | 'all' | 'one';

export type ThemePreference = 'dark' | 'light' | 'system';

export interface LyricWord {
  text: string;
  start: number;
  end: number;
}

export interface LyricLine {
  id: string;
  start: number;
  end: number;
  words: LyricWord[];
  isInterlude?: boolean;
}

export interface SynthRecipe {
  bpm: number;
  chords: number[][];
  melody: number[];
  flavor: 'rhodes' | 'pad' | 'pluck' | 'brass' | 'pulse' | 'acoustic';
  percussion: number;
  warmth: number;
}

export interface Track {
  id: string;
  tidalId?: string | number;
  source?: 'tidal' | 'local' | 'offline';
  isrc?: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  artwork: string;
  duration: number; // seconds
  trackNumber: number;
  genre: string;
  year: number;
  explicit?: boolean;
  lossless: boolean;
  hiRes?: boolean;
  dolbyAtmos?: boolean;
  palette: [string, string, string];
  synth: SynthRecipe;
  lyrics: LyricLine[];
  lyricsLoaded?: boolean;
  audioUrl?: string;
}

export interface Album {
  id: string;
  tidalId?: string | number;
  title: string;
  artistId: string;
  artistName: string;
  artwork: string;
  genre: string;
  year: number;
  editorialNote: string;
  kicker?: string;
  palette: [string, string, string];
  lossless: boolean;
  hiRes?: boolean;
  dolbyAtmos?: boolean;
  trackIds: string[];
}

export interface Artist {
  id: string;
  tidalId?: string | number;
  name: string;
  artwork: string;
  heroImage: string;
  genre: string;
  monthlyListeners: string;
  bio: string;
  palette: [string, string, string];
  albumIds: string[];
}

export interface Playlist {
  id: string;
  tidalUuid?: string;
  title: string;
  subtitle: string;
  curator: string;
  artwork: string;
  gradient?: string;
  trackIds: string[];
  isUserCreated?: boolean;
  updatedLabel?: string;
}

export interface RadioStation {
  id: string;
  name: string;
  tagline: string;
  showTitle: string;
  host: string;
  schedule: string;
  artwork: string;
  accent: string;
  isLive: boolean;
  trackIds: string[];
  seedQuery?: string;
}

export interface AudioOutputDevice {
  id: string;
  name: string;
  type: 'iphone' | 'airpods' | 'homepod' | 'monitors';
  battery?: string;
}

export interface AppSettings {
  theme: ThemePreference;
  audioQuality: AudioQualityTier;
  dolbyAtmos: boolean;
  losslessEnabled: boolean;
  crossfadeSeconds: number;
  eqPreset: EQPreset;
  animatedArtwork: boolean;
  hapticsEnabled: boolean;
  reduceMotion: boolean;
  reduceTransparency: boolean;
  userName: string;
  favoriteGenres: string[];
  onboardingComplete: boolean;
}

export type MainTab = 'home' | 'new' | 'radio' | 'library' | 'search';

export type NavRoute =
  | { type: 'album'; albumId: string }
  | { type: 'artist'; artistId: string }
  | { type: 'playlist'; playlistId: string }
  | {
      type: 'library-section';
      section:
        | 'playlists'
        | 'artists'
        | 'albums'
        | 'songs'
        | 'favorites'
        | 'downloaded'
        | 'recent';
    }
  | { type: 'category'; genre: string };
