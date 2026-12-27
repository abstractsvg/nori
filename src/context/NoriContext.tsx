import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine, triggerHaptic } from '../audio/AudioEngine';
import { ARTWORKS } from '../data/artworks';
import {
  ALBUMS,
  ARTISTS,
  AUDIO_OUTPUT_DEVICES,
  CURATED_PLAYLISTS,
  TRACKS,
} from '../data/catalog';
import {
  fetchCherriRecommendations,
  fetchSyncedLyricsForTrack,
  loadCherriInitialCatalog,
} from '../services/cherriMusic';
import type {
  Album,
  AppSettings,
  Artist,
  MainTab,
  NavRoute,
  Playlist,
  RepeatMode,
  Track,
} from '../types/music';

const STORAGE_KEY = 'nori_app_state_v3';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  audioQuality: 'lossless',
  dolbyAtmos: true,
  losslessEnabled: true,
  crossfadeSeconds: 4,
  eqPreset: 'off',
  animatedArtwork: true,
  hapticsEnabled: true,
  reduceMotion: false,
  reduceTransparency: false,
  userName: 'Alex',
  favoriteGenres: ['Electronic', 'R&B', 'Ambient'],
  onboardingComplete: false,
};

interface PersistedSlice {
  settings: AppSettings;
  favorites: string[];
  downloaded: string[];
  recentlyPlayed: string[];
  userPlaylists: Playlist[];
  recentSearches: string[];
  volume: number;
  selectedOutputId: string;
  currentTrackId: string;
}

function loadPersisted(): Partial<PersistedSlice> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedSlice>;
  } catch {
    return {};
  }
}

export type PlayerViewMode = 'artwork' | 'lyrics' | 'queue';

interface NoriContextValue {
  // Catalog (live cherri-v3 + offline fallback + user imported)
  allTracks: Track[];
  allAlbums: Album[];
  allArtists: Artist[];
  liveHits: Track[];
  liveChill: Track[];
  liveRnb: Track[];
  liveElectronic: Track[];
  isLiveCatalogReady: boolean;
  getTrack: (id: string) => Track | undefined;
  getAlbum: (id: string) => Album | undefined;
  getArtist: (id: string) => Artist | undefined;
  registerDynamicItems: (items: { tracks?: Track[]; albums?: Album[]; artists?: Artist[] }) => void;
  allPlaylists: Playlist[];

  // Playback
  currentTrack: Track;
  isPlaying: boolean;
  isLoadingStream: boolean;
  currentTime: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  autoplay: boolean;
  queueIds: string[];
  historyIds: string[];
  playTrack: (trackId: string, contextQueue?: string[], directTrack?: Track) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleAutoplay: () => void;
  playNextInQueue: (trackId: string) => void;
  addToQueueEnd: (trackId: string) => void;
  removeFromQueue: (index: number) => void;
  moveQueueItem: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;

  // Library & Playlists
  favorites: string[];
  downloaded: string[];
  downloadingIds: string[];
  recentlyPlayed: string[];
  userPlaylists: Playlist[];
  isFavorite: (trackId: string) => boolean;
  toggleFavorite: (trackId: string) => void;
  isDownloaded: (trackId: string) => boolean;
  toggleDownload: (trackId: string) => void;
  createPlaylist: (title: string, subtitle: string, artwork: string, trackIds: string[]) => Playlist;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  importAudioFiles: (files: FileList) => void;

  // Navigation
  activeTab: MainTab;
  navStack: NavRoute[];
  switchTab: (tab: MainTab) => void;
  pushRoute: (route: NavRoute) => void;
  popRoute: () => void;
  isScrolledDown: boolean;
  setIsScrolledDown: (scrolled: boolean) => void;

  // Overlays & Modals
  isPlayerOpen: boolean;
  openPlayer: (mode?: PlayerViewMode) => void;
  closePlayer: () => void;
  playerViewMode: PlayerViewMode;
  setPlayerViewMode: (mode: PlayerViewMode) => void;
  contextTrack: Track | null;
  openContextMenu: (track: Track) => void;
  closeContextMenu: () => void;
  isProfileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  isCreatePlaylistOpen: boolean;
  setCreatePlaylistOpen: (open: boolean) => void;
  playlistPickerTrackId: string | null;
  setPlaylistPickerTrackId: (id: string | null) => void;
  isAudioOutputOpen: boolean;
  setAudioOutputOpen: (open: boolean) => void;
  selectedOutputId: string;
  setSelectedOutputId: (id: string) => void;

  // Search
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  removeRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;

  // Settings & Toast
  settings: AppSettings;
  resolvedTheme: 'dark' | 'light';
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetLibraryData: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const NoriContext = createContext<NoriContextValue | null>(null);

export const NoriProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadPersisted(), []);

  const [settings, setSettings] = useState<AppSettings>({
    ...DEFAULT_SETTINGS,
    ...(initial.settings ?? {}),
  });

  // Live cherri-v3 dynamic registries (merged seamlessly with fallback catalog)
  const [dynamicTracks, setDynamicTracks] = useState<Record<string, Track>>({});
  const [dynamicAlbums, setDynamicAlbums] = useState<Record<string, Album>>({});
  const [dynamicArtists, setDynamicArtists] = useState<Record<string, Artist>>({});
  const [liveHits, setLiveHits] = useState<Track[]>([]);
  const [liveChill, setLiveChill] = useState<Track[]>([]);
  const [liveRnb, setLiveRnb] = useState<Track[]>([]);
  const [liveElectronic, setLiveElectronic] = useState<Track[]>([]);
  const [isLiveCatalogReady, setIsLiveCatalogReady] = useState(false);

  const [importedTracks, setImportedTracks] = useState<Track[]>([]);

  const registerDynamicItems = useCallback(
    (items: { tracks?: Track[]; albums?: Album[]; artists?: Artist[] }) => {
      if (items.tracks && items.tracks.length > 0) {
        setDynamicTracks((prev) => {
          const next = { ...prev };
          items.tracks!.forEach((t) => {
            const existing = next[t.id];
            next[t.id] = existing && existing.lyrics.length > 0 ? { ...t, lyrics: existing.lyrics, lyricsLoaded: existing.lyricsLoaded } : t;
          });
          return next;
        });
      }
      if (items.albums && items.albums.length > 0) {
        setDynamicAlbums((prev) => {
          const next = { ...prev };
          items.albums!.forEach((a) => {
            const existing = next[a.id];
            next[a.id] =
              existing && existing.trackIds.length > a.trackIds.length
                ? { ...a, trackIds: existing.trackIds }
                : a;
          });
          return next;
        });
      }
      if (items.artists && items.artists.length > 0) {
        setDynamicArtists((prev) => {
          const next = { ...prev };
          items.artists!.forEach((ar) => {
            next[ar.id] = ar;
          });
          return next;
        });
      }
    },
    []
  );

  const allTracks = useMemo(() => {
    const map = new Map<string, Track>();
    Object.values(dynamicTracks).forEach((t) => map.set(t.id, t));
    importedTracks.forEach((t) => map.set(t.id, t));
    TRACKS.forEach((t) => {
      if (!map.has(t.id)) map.set(t.id, t);
    });
    return Array.from(map.values());
  }, [dynamicTracks, importedTracks]);

  const allAlbums = useMemo(() => {
    const map = new Map<string, Album>();
    Object.values(dynamicAlbums).forEach((a) => map.set(a.id, a));
    ALBUMS.forEach((a) => {
      if (!map.has(a.id)) map.set(a.id, a);
    });
    return Array.from(map.values());
  }, [dynamicAlbums]);

  const allArtists = useMemo(() => {
    const map = new Map<string, Artist>();
    Object.values(dynamicArtists).forEach((a) => map.set(a.id, a));
    ARTISTS.forEach((a) => {
      if (!map.has(a.id)) map.set(a.id, a);
    });
    return Array.from(map.values());
  }, [dynamicArtists]);

  const trackLookup = useMemo(() => new Map(allTracks.map((t) => [t.id, t])), [allTracks]);
  const albumLookup = useMemo(() => new Map(allAlbums.map((a) => [a.id, a])), [allAlbums]);
  const artistLookup = useMemo(() => new Map(allArtists.map((a) => [a.id, a])), [allArtists]);

  const getTrack = useCallback((id: string) => trackLookup.get(id), [trackLookup]);
  const getAlbum = useCallback((id: string) => albumLookup.get(id), [albumLookup]);
  const getArtist = useCallback((id: string) => artistLookup.get(id), [artistLookup]);

  const [favorites, setFavorites] = useState<string[]>(
    initial.favorites ?? ['track-solstice-1', 'track-velvet-1', 'track-mercer-1']
  );
  const [downloaded, setDownloaded] = useState<string[]>(
    initial.downloaded ?? ['track-solstice-1', 'track-solstice-2', 'track-nocturne-1']
  );
  const [downloadingIds, setDownloadingIds] = useState<string[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(
    initial.recentlyPlayed ?? [
      'track-solstice-1',
      'track-velvet-1',
      'track-nocturne-1',
      'track-petal-1',
      'track-mercer-1',
      'track-obsidian-1',
    ]
  );
  const [userPlaylists, setUserPlaylists] = useState<Playlist[]>(
    initial.userPlaylists ?? [
      {
        id: 'user-pl-late-drive',
        title: 'Late Night Drive',
        subtitle: 'Personal favorites for midnight highways and glowing city windows.',
        curator: initial.settings?.userName || 'Alex',
        artwork: ARTWORKS.velvetTide,
        isUserCreated: true,
        updatedLabel: 'Updated Yesterday',
        trackIds: ['track-solstice-1', 'track-velvet-1', 'track-obsidian-1', 'track-mercer-1'],
      },
    ]
  );

  const curatedWithLive = useMemo<Playlist[]>(() => {
    if (liveHits.length === 0 && liveChill.length === 0) return CURATED_PLAYLISTS;
    return CURATED_PLAYLISTS.map((pl) => {
      if (pl.id === 'pl-new-daily' && liveHits.length > 0) {
        return {
          ...pl,
          artwork: liveHits[0].artwork,
          trackIds: liveHits.map((t) => t.id),
          subtitle: 'Live global hits streamed through cherri-v3 HiFi audio sources.',
        };
      }
      if (pl.id === 'pl-nori-chill' && liveChill.length > 0) {
        return {
          ...pl,
          artwork: liveChill[0].artwork,
          trackIds: liveChill.map((t) => t.id),
        };
      }
      if (pl.id === 'pl-club-chrome' && liveElectronic.length > 0) {
        return {
          ...pl,
          artwork: liveElectronic[0].artwork,
          trackIds: liveElectronic.map((t) => t.id),
        };
      }
      if (pl.id === 'pl-after-hours' && liveRnb.length > 0) {
        return {
          ...pl,
          artwork: liveRnb[0].artwork,
          trackIds: liveRnb.map((t) => t.id),
        };
      }
      return pl;
    });
  }, [liveHits, liveChill, liveElectronic, liveRnb]);

  const allPlaylists = useMemo(
    () => [...userPlaylists, ...curatedWithLive],
    [userPlaylists, curatedWithLive]
  );

  // Playback State
  const [currentTrackId, setCurrentTrackId] = useState<string>(
    initial.currentTrackId && TRACKS.some((t) => t.id === initial.currentTrackId)
      ? initial.currentTrackId
      : TRACKS[0].id
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingStream, setIsLoadingStream] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolumeState] = useState(initial.volume ?? 0.78);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [autoplay, setAutoplay] = useState(true);
  const [queueIds, setQueueIds] = useState<string[]>([
    'track-solstice-2',
    'track-velvet-1',
    'track-nocturne-1',
    'track-petal-1',
    'track-mercer-1',
    'track-obsidian-1',
  ]);
  const [historyIds, setHistoryIds] = useState<string[]>([
    'track-daybreak-1',
    'track-velvet-2',
  ]);

  // Navigation State
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [navStacks, setNavStacks] = useState<Record<MainTab, NavRoute[]>>({
    home: [],
    new: [],
    radio: [],
    library: [],
    search: [],
  });
  const [isScrolledDown, setIsScrolledDown] = useState(false);

  // Overlays & Modals
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [playerViewMode, setPlayerViewMode] = useState<PlayerViewMode>('artwork');
  const [contextTrack, setContextTrack] = useState<Track | null>(null);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [isCreatePlaylistOpen, setCreatePlaylistOpen] = useState(false);
  const [playlistPickerTrackId, setPlaylistPickerTrackId] = useState<string | null>(null);
  const [isAudioOutputOpen, setAudioOutputOpen] = useState(false);
  const [selectedOutputId, setSelectedOutputId] = useState(
    initial.selectedOutputId ?? AUDIO_OUTPUT_DEVICES[0].id
  );

  const [recentSearches, setRecentSearches] = useState<string[]>(
    initial.recentSearches ?? ['Frank Ocean', 'SZA', 'Daft Punk', 'The Weeknd']
  );

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Hydrate live x8rr/cherri-v3 catalog on mount
  useEffect(() => {
    let active = true;
    void loadCherriInitialCatalog()
      .then((res) => {
        if (!active) return;
        const allFetched = [...res.hits, ...res.chill, ...res.rnb, ...res.electronic];
        if (allFetched.length === 0) return;
        registerDynamicItems({
          tracks: allFetched,
          albums: res.albums,
          artists: res.artists,
        });
        setLiveHits(res.hits);
        setLiveChill(res.chill);
        setLiveRnb(res.rnb);
        setLiveElectronic(res.electronic);
        setIsLiveCatalogReady(true);

        // If user hasn't started playing yet, prime the player with the first live cherri-v3 hit
        setCurrentTrackId((prev) => {
          if (prev === TRACKS[0].id && res.hits[0]) {
            audioEngine.loadTrack(res.hits[0], false);
            return res.hits[0].id;
          }
          return prev;
        });
        if (res.hits.length > 1) {
          setQueueIds(res.hits.slice(1, 8).map((t) => t.id));
        }
      })
      .catch(() => {
        // Offline fallback catalog stays active cleanly
      });
    return () => {
      active = false;
    };
  }, [registerDynamicItems]);

  const currentTrack = useMemo(
    () => trackLookup.get(currentTrackId) ?? TRACKS[0],
    [trackLookup, currentTrackId]
  );

  // Fetch real synchronized lyrics via LRCLIB for live cherri-v3 tracks
  useEffect(() => {
    if (currentTrack.source !== 'tidal' || currentTrack.lyricsLoaded) return;
    let cancelled = false;
    void fetchSyncedLyricsForTrack(currentTrack).then((lines) => {
      if (cancelled) return;
      setDynamicTracks((prev) => {
        const existing = prev[currentTrack.id] ?? currentTrack;
        return {
          ...prev,
          [currentTrack.id]: {
            ...existing,
            lyrics: lines,
            lyricsLoaded: true,
          },
        };
      });
    });
    return () => {
      cancelled = true;
    };
  }, [currentTrack]);

  // Resolve system theme
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
    document.documentElement.setAttribute(
      'data-reduce-motion',
      settings.reduceMotion ? 'true' : 'false'
    );
    document.documentElement.setAttribute(
      'data-reduce-transparency',
      settings.reduceTransparency ? 'true' : 'false'
    );
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#000000' : '#FFFFFF');
    }
  }, [resolvedTheme, settings.reduceMotion, settings.reduceTransparency]);

  useEffect(() => {
    try {
      const payload: PersistedSlice = {
        settings,
        favorites,
        downloaded,
        recentlyPlayed: recentlyPlayed.slice(0, 24),
        userPlaylists,
        recentSearches: recentSearches.slice(0, 10),
        volume,
        selectedOutputId,
        currentTrackId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    settings,
    favorites,
    downloaded,
    recentlyPlayed,
    userPlaylists,
    recentSearches,
    volume,
    selectedOutputId,
    currentTrackId,
  ]);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    audioEngine.applyEQ(settings.eqPreset);
  }, [settings.eqPreset]);

  useEffect(() => {
    audioEngine.setSpatialAudio(settings.dolbyAtmos);
  }, [settings.dolbyAtmos]);

  useEffect(() => {
    audioEngine.setQuality(settings.audioQuality);
  }, [settings.audioQuality]);

  useEffect(() => {
    audioEngine.setOnLoading(setIsLoadingStream);
    audioEngine.setOnError((msg) => showToast(msg));
  }, [showToast]);

  const initializedEngineRef = useRef(false);
  useEffect(() => {
    if (!initializedEngineRef.current) {
      initializedEngineRef.current = true;
      audioEngine.loadTrack(currentTrack, false);
    }
  }, [currentTrack]);

  useEffect(() => {
    if (!isPlaying) return;
    let frameId = 0;
    const loop = () => {
      setCurrentTime(audioEngine.getCurrentTime());
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const playTrack = useCallback(
    (trackId: string, contextQueue?: string[], directTrack?: Track) => {
      const target = directTrack ?? trackLookup.get(trackId);
      if (!target) return;

      if (directTrack && !trackLookup.has(directTrack.id)) {
        registerDynamicItems({ tracks: [directTrack] });
      }

      triggerHaptic(settings.hapticsEnabled, 10);

      if (currentTrackId && currentTrackId !== target.id) {
        setHistoryIds((prev) =>
          [currentTrackId, ...prev.filter((id) => id !== currentTrackId)].slice(0, 30)
        );
      }

      setCurrentTrackId(target.id);
      setCurrentTime(0);
      setIsPlaying(true);
      audioEngine.loadTrack(target, true);

      setRecentlyPlayed((prev) =>
        [target.id, ...prev.filter((id) => id !== target.id)].slice(0, 24)
      );

      if (contextQueue) {
        const idx = contextQueue.indexOf(target.id);
        const upcoming =
          idx >= 0
            ? contextQueue.slice(idx + 1)
            : contextQueue.filter((id) => id !== target.id);
        if (upcoming.length > 0) {
          setQueueIds(upcoming);
        }
      }
    },
    [trackLookup, currentTrackId, settings.hapticsEnabled, registerDynamicItems]
  );

  const nextTrackRef = useRef<() => void>(() => {});

  const nextTrack = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 8);
    if (repeat === 'one') {
      audioEngine.seek(0);
      audioEngine.play();
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    if (queueIds.length > 0) {
      const pickIdx = shuffle ? Math.floor(Math.random() * queueIds.length) : 0;
      const nextId = queueIds[pickIdx];
      const remaining = queueIds.filter((_, i) => i !== pickIdx);
      setQueueIds(remaining);
      playTrack(nextId);
      return;
    }

    if (autoplay && currentTrack.tidalId) {
      void fetchCherriRecommendations(currentTrack.tidalId).then((recs) => {
        if (recs.length > 0) {
          registerDynamicItems({ tracks: recs });
          playTrack(
            recs[0].id,
            recs.map((r) => r.id),
            recs[0]
          );
          return;
        }
        const idx = allTracks.findIndex((t) => t.id === currentTrackId);
        const fallback = allTracks[(idx + 1) % allTracks.length];
        if (fallback) playTrack(fallback.id);
      });
      return;
    }

    if (repeat === 'all' || autoplay) {
      const idx = allTracks.findIndex((t) => t.id === currentTrackId);
      const nextIdx = shuffle
        ? Math.floor(Math.random() * allTracks.length)
        : (idx + 1) % allTracks.length;
      const fallback = allTracks[nextIdx];
      if (fallback) {
        playTrack(fallback.id);
      }
    } else {
      audioEngine.pause();
      setIsPlaying(false);
    }
  }, [
    queueIds,
    shuffle,
    repeat,
    autoplay,
    allTracks,
    currentTrack,
    currentTrackId,
    playTrack,
    registerDynamicItems,
    settings.hapticsEnabled,
  ]);

  useEffect(() => {
    nextTrackRef.current = nextTrack;
  }, [nextTrack]);

  useEffect(() => {
    audioEngine.setOnEnded(() => {
      nextTrackRef.current();
    });
  }, []);

  const prevTrack = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 8);
    if (audioEngine.getCurrentTime() > 3) {
      audioEngine.seek(0);
      setCurrentTime(0);
      return;
    }
    if (historyIds.length > 0) {
      const [prevId, ...rest] = historyIds;
      setHistoryIds(rest);
      setQueueIds((q) => [currentTrackId, ...q]);
      const target = trackLookup.get(prevId);
      if (target) {
        setCurrentTrackId(prevId);
        setCurrentTime(0);
        setIsPlaying(true);
        audioEngine.loadTrack(target, true);
      }
      return;
    }
    const idx = allTracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = (idx - 1 + allTracks.length) % allTracks.length;
    playTrack(allTracks[prevIdx].id);
  }, [historyIds, currentTrackId, trackLookup, allTracks, playTrack, settings.hapticsEnabled]);

  const togglePlayPause = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 10);
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.play();
      setIsPlaying(true);
    }
  }, [isPlaying, settings.hapticsEnabled]);

  const seekTo = useCallback((seconds: number) => {
    audioEngine.seek(seconds);
    setCurrentTime(seconds);
  }, []);

  // Native iOS / Android Lock Screen, Control Center & AirPods controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artistName,
        album: currentTrack.albumTitle,
        artwork: currentTrack.artwork
          ? [{ src: currentTrack.artwork, sizes: '640x640', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => {
        audioEngine.play();
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioEngine.pause();
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler('previoustrack', prevTrack);
      navigator.mediaSession.setActionHandler('nexttrack', nextTrack);
      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (typeof details.seekTime === 'number') {
          seekTo(details.seekTime);
        }
      });
    } catch {
      // Ignore on browsers with partial Media Session support
    }
  }, [currentTrack, isPlaying, prevTrack, nextTrack, seekTo]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    audioEngine.setVolume(clamped);
  }, []);

  const toggleShuffle = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 8);
    setShuffle((s) => {
      const next = !s;
      showToast(next ? 'Shuffle On' : 'Shuffle Off');
      return next;
    });
  }, [settings.hapticsEnabled, showToast]);

  const cycleRepeat = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 8);
    setRepeat((r) => {
      const next: RepeatMode = r === 'off' ? 'all' : r === 'all' ? 'one' : 'off';
      showToast(next === 'off' ? 'Repeat Off' : next === 'all' ? 'Repeat All' : 'Repeat One');
      return next;
    });
  }, [settings.hapticsEnabled, showToast]);

  const toggleAutoplay = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 8);
    setAutoplay((a) => {
      const next = !a;
      showToast(next ? 'Autoplay On' : 'Autoplay Off');
      return next;
    });
  }, [settings.hapticsEnabled, showToast]);

  const playNextInQueue = useCallback(
    (trackId: string) => {
      triggerHaptic(settings.hapticsEnabled, 10);
      setQueueIds((prev) => [trackId, ...prev.filter((id) => id !== trackId)]);
      showToast('Playing Next');
    },
    [settings.hapticsEnabled, showToast]
  );

  const addToQueueEnd = useCallback(
    (trackId: string) => {
      triggerHaptic(settings.hapticsEnabled, 10);
      setQueueIds((prev) => [...prev, trackId]);
      showToast('Added to Queue');
    },
    [settings.hapticsEnabled, showToast]
  );

  const removeFromQueue = useCallback((index: number) => {
    setQueueIds((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const moveQueueItem = useCallback((fromIndex: number, toIndex: number) => {
    setQueueIds((prev) => {
      if (toIndex < 0 || toIndex >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, item);
      return copy;
    });
  }, []);

  const clearQueue = useCallback(() => {
    setQueueIds([]);
    showToast('Queue Cleared');
  }, [showToast]);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback(
    (id: string) => {
      triggerHaptic(settings.hapticsEnabled, 12);
      setFavorites((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? 'Removed from Favorites' : 'Added to Favorites');
        return exists ? prev.filter((x) => x !== id) : [id, ...prev];
      });
    },
    [settings.hapticsEnabled, showToast]
  );

  const isDownloaded = useCallback((id: string) => downloaded.includes(id), [downloaded]);

  const toggleDownload = useCallback(
    (id: string) => {
      triggerHaptic(settings.hapticsEnabled, 10);
      if (downloaded.includes(id)) {
        setDownloaded((prev) => prev.filter((x) => x !== id));
        showToast('Removed Download');
        return;
      }
      if (downloadingIds.includes(id)) return;
      setDownloadingIds((prev) => [...prev, id]);
      window.setTimeout(() => {
        setDownloadingIds((prev) => prev.filter((x) => x !== id));
        setDownloaded((prev) => (prev.includes(id) ? prev : [id, ...prev]));
        showToast('Downloaded for Offline');
      }, 900);
    },
    [downloaded, downloadingIds, settings.hapticsEnabled, showToast]
  );

  const createPlaylist = useCallback(
    (title: string, subtitle: string, artwork: string, trackIds: string[]): Playlist => {
      const pl: Playlist = {
        id: `user-pl-${Date.now()}`,
        title: title.trim() || 'Untitled Playlist',
        subtitle: subtitle.trim() || 'Curated in nori',
        curator: settings.userName || 'You',
        artwork,
        trackIds,
        isUserCreated: true,
        updatedLabel: 'Just Created',
      };
      setUserPlaylists((prev) => [pl, ...prev]);
      showToast(`Created “${pl.title}”`);
      return pl;
    },
    [settings.userName, showToast]
  );

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      setUserPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
      showToast('Playlist Deleted');
    },
    [showToast]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setUserPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? {
                ...p,
                trackIds: p.trackIds.includes(trackId) ? p.trackIds : [...p.trackIds, trackId],
                updatedLabel: 'Updated Just Now',
              }
            : p
        )
      );
      const found = userPlaylists.find((p) => p.id === playlistId);
      showToast(found ? `Added to ${found.title}` : 'Added to Playlist');
    },
    [userPlaylists, showToast]
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setUserPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? { ...p, trackIds: p.trackIds.filter((id) => id !== trackId) }
            : p
        )
      );
      showToast('Removed from Playlist');
    },
    [showToast]
  );

  const importAudioFiles = useCallback(
    (files: FileList) => {
      const added: Track[] = [];
      Array.from(files).forEach((file, idx) => {
        const url = URL.createObjectURL(file);
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        const track: Track = {
          id: `local-${Date.now()}-${idx}`,
          source: 'local',
          title: cleanName,
          artistId: 'artist-sora',
          artistName: 'Local Import',
          albumId: 'album-solstice',
          albumTitle: 'Imported Audio',
          artwork: ARTWORKS.noriChill,
          duration: 180,
          trackNumber: idx + 1,
          genre: 'Imported',
          year: new Date().getFullYear(),
          lossless: true,
          palette: ['#273445', '#12151C', '#415873'],
          synth: TRACKS[0].synth,
          lyrics: [],
          lyricsLoaded: true,
          audioUrl: url,
        };
        const probe = new Audio(url);
        probe.addEventListener('loadedmetadata', () => {
          if (Number.isFinite(probe.duration) && probe.duration > 0) {
            setImportedTracks((prev) =>
              prev.map((t) =>
                t.id === track.id ? { ...t, duration: Math.round(probe.duration) } : t
              )
            );
          }
        });
        added.push(track);
      });
      if (added.length > 0) {
        setImportedTracks((prev) => [...added, ...prev]);
        setDownloaded((prev) => [...added.map((t) => t.id), ...prev]);
        showToast(`Imported ${added.length} audio ${added.length === 1 ? 'track' : 'tracks'}`);
      }
    },
    [showToast]
  );

  const navStack = navStacks[activeTab];

  const switchTab = useCallback(
    (tab: MainTab) => {
      triggerHaptic(settings.hapticsEnabled, 6);
      if (tab === activeTab) {
        setNavStacks((prev) => ({ ...prev, [tab]: [] }));
      } else {
        setActiveTab(tab);
      }
      setIsScrolledDown(false);
    },
    [activeTab, settings.hapticsEnabled]
  );

  const pushRoute = useCallback(
    (route: NavRoute) => {
      triggerHaptic(settings.hapticsEnabled, 6);
      setNavStacks((prev) => ({
        ...prev,
        [activeTab]: [...prev[activeTab], route],
      }));
      setIsScrolledDown(false);
    },
    [activeTab, settings.hapticsEnabled]
  );

  const popRoute = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 6);
    setNavStacks((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].slice(0, -1),
    }));
    setIsScrolledDown(false);
  }, [activeTab, settings.hapticsEnabled]);

  const openPlayer = useCallback(
    (mode: PlayerViewMode = 'artwork') => {
      triggerHaptic(settings.hapticsEnabled, 10);
      setPlayerViewMode(mode);
      setIsPlayerOpen(true);
    },
    [settings.hapticsEnabled]
  );

  const closePlayer = useCallback(() => {
    triggerHaptic(settings.hapticsEnabled, 8);
    setIsPlayerOpen(false);
  }, [settings.hapticsEnabled]);

  const openContextMenu = useCallback(
    (track: Track) => {
      triggerHaptic(settings.hapticsEnabled, 14);
      setContextTrack(track);
    },
    [settings.hapticsEnabled]
  );

  const closeContextMenu = useCallback(() => setContextTrack(null), []);

  const addRecentSearch = useCallback((q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setRecentSearches((prev) =>
      [trimmed, ...prev.filter((x) => x.toLowerCase() !== trimmed.toLowerCase())].slice(0, 8)
    );
  }, []);

  const removeRecentSearch = useCallback((q: string) => {
    setRecentSearches((prev) => prev.filter((x) => x !== q));
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetLibraryData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setFavorites(['track-solstice-1', 'track-velvet-1']);
    setDownloaded(['track-solstice-1']);
    setRecentlyPlayed(['track-solstice-1', 'track-velvet-1']);
    setUserPlaylists([]);
    setRecentSearches([]);
    showToast('Library Reset');
  }, [showToast]);

  const value: NoriContextValue = {
    allTracks,
    allAlbums,
    allArtists,
    liveHits,
    liveChill,
    liveRnb,
    liveElectronic,
    isLiveCatalogReady,
    getTrack,
    getAlbum,
    getArtist,
    registerDynamicItems,
    allPlaylists,
    currentTrack,
    isPlaying,
    isLoadingStream,
    currentTime,
    volume,
    shuffle,
    repeat,
    autoplay,
    queueIds,
    historyIds,
    playTrack,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    toggleAutoplay,
    playNextInQueue,
    addToQueueEnd,
    removeFromQueue,
    moveQueueItem,
    clearQueue,
    favorites,
    downloaded,
    downloadingIds,
    recentlyPlayed,
    userPlaylists,
    isFavorite,
    toggleFavorite,
    isDownloaded,
    toggleDownload,
    createPlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    importAudioFiles,
    activeTab,
    navStack,
    switchTab,
    pushRoute,
    popRoute,
    isScrolledDown,
    setIsScrolledDown,
    isPlayerOpen,
    openPlayer,
    closePlayer,
    playerViewMode,
    setPlayerViewMode,
    contextTrack,
    openContextMenu,
    closeContextMenu,
    isProfileOpen,
    setProfileOpen,
    isCreatePlaylistOpen,
    setCreatePlaylistOpen,
    playlistPickerTrackId,
    setPlaylistPickerTrackId,
    isAudioOutputOpen,
    setAudioOutputOpen,
    selectedOutputId,
    setSelectedOutputId,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    settings,
    resolvedTheme,
    updateSettings,
    resetLibraryData,
    toast,
    showToast,
  };

  return <NoriContext.Provider value={value}>{children}</NoriContext.Provider>;
};

export function useNori(): NoriContextValue {
  const ctx = useContext(NoriContext);
  if (!ctx) throw new Error('useNori must be used within NoriProvider');
  return ctx;
}
