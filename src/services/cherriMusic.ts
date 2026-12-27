import musicSources from '../config/music-sources.json';
import { ARTWORKS } from '../data/artworks';
import type {
  Album,
  Artist,
  AudioQualityTier,
  LyricLine,
  Track,
} from '../types/music';

const SAME_ORIGIN_PROXY = '/api/cherri';

const API_BASES = Array.from(
  new Set([
    SAME_ORIGIN_PROXY,
    ...(musicSources.tidalStreamBases ?? []),
    ...(musicSources.musicApiBases ?? []),
  ])
).map((u) => u.replace(/\/+$/, ''));

const REQUEST_TIMEOUT_MS = 6500;
let preferredBase: string | null = SAME_ORIGIN_PROXY;

interface RawTidalArtist {
  id?: number | string;
  name?: string;
  picture?: string | null;
}

interface RawTidalAlbum {
  id?: number | string;
  title?: string;
  cover?: string | null;
  vibrantColor?: string | null;
  releaseDate?: string;
  audioModes?: string[];
  artist?: RawTidalArtist;
  artists?: RawTidalArtist[];
}

interface RawTidalTrack {
  id: number | string;
  title: string;
  duration?: number;
  trackNumber?: number;
  version?: string | null;
  explicit?: boolean;
  audioQuality?: string;
  audioModes?: string[];
  isrc?: string;
  artist?: RawTidalArtist;
  artists?: RawTidalArtist[];
  album?: RawTidalAlbum;
}

interface RawTidalTrackManifest {
  assetPresentation?: string;
  audioQuality?: string;
  manifestMimeType?: string;
  manifest?: string;
}

const DEFAULT_SYNTH = {
  bpm: 96,
  chords: [
    [53, 57, 60, 64],
    [50, 53, 57, 60],
    [55, 59, 62, 65],
    [48, 52, 55, 59],
  ],
  melody: [72, 76, 74, 72, 69, 71, 72, 79],
  flavor: 'rhodes' as const,
  percussion: 0.45,
  warmth: 1800,
};

/** Exact cover URL mapping from x8rr/cherri-v3/server/lib/tidal.ts */
export function tidalCoverUrl(cover: string | null | undefined, size = 640): string {
  if (!cover) return ARTWORKS.noriChill;
  if (/^https?:\/\//i.test(cover)) return cover;
  return `https://resources.tidal.com/images/${cover.replace(/-/g, '/')}/${size}x${size}.jpg`;
}

export function tidalArtistPictureUrl(picture: string | null | undefined, size = 750): string {
  if (!picture) return ARTWORKS.artistSora;
  if (/^https?:\/\//i.test(picture)) return picture;
  return `https://resources.tidal.com/images/${picture.replace(/-/g, '/')}/${size}x${size}.jpg`;
}

function qualityToTidalParam(tier: AudioQualityTier): string {
  switch (tier) {
    case 'high-efficiency':
      return 'LOW';
    case 'high-quality':
      return 'HIGH';
    case 'lossless':
      return 'LOSSLESS';
    case 'hi-res':
      return 'HI_RES_LOSSLESS';
  }
}

function paletteFromSeed(seed: string, vibrantColor?: string | null): [string, string, string] {
  if (vibrantColor && /^#[0-9a-fA-F]{6}$/.test(vibrantColor)) {
    return [vibrantColor, '#16161B', vibrantColor];
  }
  const palettes: Array<[string, string, string]> = [
    ['#3B2626', '#181416', '#5A3A3A'],
    ['#1C2F3E', '#111820', '#2E4D63'],
    ['#1E332B', '#111A17', '#325446'],
    ['#362834', '#18141A', '#543D51'],
    ['#3B2E1E', '#191511', '#5C4830'],
    ['#272730', '#131317', '#3D3D4A'],
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return palettes[Math.abs(hash) % palettes.length];
}

function orderedBases(): string[] {
  if (!preferredBase) return API_BASES;
  return [preferredBase, ...API_BASES.filter((b) => b !== preferredBase)];
}

async function fetchMirrorJson<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
  maxMirrors = 4
): Promise<T> {
  const candidates = orderedBases().slice(0, maxMirrors);
  const errors: string[] = [];

  for (const base of candidates) {
    const isRelative = base.startsWith('/');
    const origin =
      isRelative && typeof window !== 'undefined' ? window.location.origin : '';
    const fullPrefix = isRelative ? `${origin}${base}` : base;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(`${fullPrefix}${normalizedPath}`);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }

    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url.toString(), {
        signal: ctrl.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as T;
      preferredBase = base;
      return data;
    } catch (err) {
      errors.push(`${base}: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      window.clearTimeout(timer);
    }
  }
  throw new Error(`cherri-v3 mirrors failed (${path}): ${errors.slice(0, 3).join(' | ')}`);
}

/** Browser port of x8rr/cherri-v3 decodeTidalManifest */
function decodeTidalManifest(raw: unknown): { url: string; mimeType: string; isDash: boolean } {
  const root = raw as { data?: RawTidalTrackManifest } & RawTidalTrackManifest;
  const data = root?.data ?? root;
  if (!data || typeof data !== 'object') {
    throw new Error('Empty Tidal track response');
  }
  if (data.assetPresentation && data.assetPresentation !== 'FULL') {
    throw new Error(`Track presentation is ${data.assetPresentation}`);
  }
  if (typeof data.manifest !== 'string' || !data.manifest.trim()) {
    throw new Error('Missing track manifest');
  }
  const decoded = atob(data.manifest).trim();
  if (data.manifestMimeType === 'application/dash+xml' || decoded.startsWith('<')) {
    return { url: '', mimeType: 'application/dash+xml', isDash: true };
  }
  const parsed = JSON.parse(decoded) as {
    mimeType?: string;
    encryptionType?: string;
    urls?: unknown;
  };
  if (parsed.encryptionType && parsed.encryptionType !== 'NONE') {
    throw new Error(`Encrypted stream: ${parsed.encryptionType}`);
  }
  const urls = Array.isArray(parsed.urls) ? parsed.urls : [];
  const url = urls.find((u): u is string => typeof u === 'string' && /^https:\/\//i.test(u));
  if (!url) throw new Error('No HTTPS audio URL in manifest');
  return {
    url,
    mimeType: typeof parsed.mimeType === 'string' && parsed.mimeType ? parsed.mimeType : 'audio/mp4',
    isDash: false,
  };
}

const streamUrlCache = new Map<string, { url: string; mimeType: string; quality: string; expiresAt: number }>();

/**
 * Resolves a Tidal track ID to a direct playable HTTPS audio URL via cherri-v3's
 * HiFi/Monochrome mirror pool. Falls back to HIGH (320kbps MP4) if a lossless
 * tier returns a DASH MPD manifest.
 */
export async function resolveCherriStreamUrl(
  tidalId: string | number,
  tier: AudioQualityTier = 'high-quality'
): Promise<{ url: string; mimeType: string; quality: string }> {
  const requested = qualityToTidalParam(tier);
  const cacheKey = `${tidalId}:${requested}`;
  const cached = streamUrlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached;
  }

  const attempt = async (q: string) => {
    const raw = await fetchMirrorJson<{ data?: RawTidalTrackManifest } & RawTidalTrackManifest>(
      '/track/',
      { id: String(tidalId), quality: q },
      8
    );
    const decoded = decodeTidalManifest(raw);
    if (decoded.isDash) return null;
    const actualQuality = (raw?.data ?? raw)?.audioQuality || q;
    const result = {
      url: decoded.url,
      mimeType: decoded.mimeType,
      quality: actualQuality,
      expiresAt: Date.now() + 20 * 60_000,
    };
    streamUrlCache.set(cacheKey, result);
    return result;
  };

  const first = await attempt(requested);
  if (first) return first;

  // DASH manifest fallback to HIGH (MP4 playable natively in every browser <audio>)
  if (requested !== 'HIGH') {
    const fallback = await attempt('HIGH');
    if (fallback) return fallback;
  }
  throw new Error('Could not resolve direct audio stream from cherri-v3 mirrors');
}

export function mapRawTidalTrack(raw: RawTidalTrack, genre = 'Music'): Track {
  const primaryArtist =
    raw.artists && raw.artists.length > 0 ? raw.artists[0] : raw.artist;
  const artistName =
    raw.artists && raw.artists.length > 0
      ? raw.artists
          .map((a) => a.name)
          .filter(Boolean)
          .join(', ')
      : raw.artist?.name || 'Unknown Artist';
  const title = raw.version ? `${raw.title} (${raw.version})` : raw.title;
  const albumId = raw.album?.id ? `tidal-album-${raw.album.id}` : `tidal-album-${raw.id}`;
  const artistId = primaryArtist?.id ? `tidal-artist-${primaryArtist.id}` : `tidal-artist-${raw.id}`;
  const modes = raw.audioModes ?? raw.album?.audioModes ?? [];
  const quality = (raw.audioQuality || '').toUpperCase();
  const year = raw.album?.releaseDate
    ? Number(raw.album.releaseDate.slice(0, 4)) || new Date().getFullYear()
    : new Date().getFullYear();

  return {
    id: `tidal-${raw.id}`,
    tidalId: raw.id,
    source: 'tidal',
    isrc: raw.isrc,
    title,
    artistId,
    artistName,
    albumId,
    albumTitle: raw.album?.title || title,
    artwork: tidalCoverUrl(raw.album?.cover, 640),
    duration: Math.max(1, Number(raw.duration) || 180),
    trackNumber: raw.trackNumber || 1,
    genre,
    year,
    explicit: Boolean(raw.explicit),
    lossless: true,
    hiRes: quality.includes('HI_RES') || quality === 'MASTER',
    dolbyAtmos: modes.includes('DOLBY_ATMOS'),
    palette: paletteFromSeed(title + artistName, raw.album?.vibrantColor),
    synth: DEFAULT_SYNTH,
    lyrics: [],
    lyricsLoaded: false,
  };
}

function extractItems<T>(payload: unknown): T[] {
  const p = payload as {
    data?: { items?: T[]; tracks?: { items?: T[] }; albums?: { items?: T[] }; artists?: { items?: T[] } } | T[];
    items?: T[];
  };
  if (Array.isArray(p?.data)) return p.data;
  if (Array.isArray(p?.data?.items)) return p.data.items;
  if (Array.isArray(p?.items)) return p.items;
  return [];
}

export interface CherriSearchResult {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
}

export async function searchCherriMusic(
  query: string,
  limit = 18
): Promise<CherriSearchResult> {
  const q = query.trim();
  if (!q) return { tracks: [], albums: [], artists: [] };

  const [trackRes, albumRes, artistRes] = await Promise.allSettled([
    fetchMirrorJson<unknown>('/search/', { s: q, limit }, 6),
    fetchMirrorJson<unknown>('/search/', { al: q, limit: 8 }, 4),
    fetchMirrorJson<unknown>('/search/', { a: q, limit: 6 }, 4),
  ]);

  const rawTracks =
    trackRes.status === 'fulfilled'
      ? extractItems<RawTidalTrack>(trackRes.value).filter((t) => Boolean(t?.id && t?.title))
      : [];
  const tracks = rawTracks.slice(0, limit).map((t) => mapRawTidalTrack(t, 'Search'));

  const albumMap = new Map<string, Album>();
  const rawAlbums =
    albumRes.status === 'fulfilled'
      ? (
          (albumRes.value as { data?: { albums?: { items?: RawTidalAlbum[] }; items?: RawTidalAlbum[] } })
            ?.data?.albums?.items ??
          extractItems<RawTidalAlbum>(albumRes.value)
        )
      : [];

  rawAlbums.forEach((al) => {
    if (!al?.id || !al?.title) return;
    const id = `tidal-album-${al.id}`;
    const artist = al.artists?.[0] ?? al.artist;
    albumMap.set(id, {
      id,
      tidalId: al.id,
      title: al.title,
      artistId: artist?.id ? `tidal-artist-${artist.id}` : `tidal-artist-${al.id}`,
      artistName: artist?.name || 'Unknown Artist',
      artwork: tidalCoverUrl(al.cover, 640),
      genre: 'Album',
      year: al.releaseDate ? Number(al.releaseDate.slice(0, 4)) || 2026 : 2026,
      editorialNote: `${al.title} by ${artist?.name || 'Artist'} — streaming via cherri-v3.`,
      palette: paletteFromSeed(al.title, al.vibrantColor),
      lossless: true,
      dolbyAtmos: (al.audioModes ?? []).includes('DOLBY_ATMOS'),
      trackIds: [],
    });
  });

  // Also derive albums from search tracks if album search returned sparse hits
  tracks.forEach((t) => {
    if (!albumMap.has(t.albumId)) {
      albumMap.set(t.albumId, {
        id: t.albumId,
        tidalId: t.albumId.replace('tidal-album-', ''),
        title: t.albumTitle,
        artistId: t.artistId,
        artistName: t.artistName,
        artwork: t.artwork,
        genre: t.genre,
        year: t.year,
        editorialNote: `Streaming in Lossless quality via cherri-v3.`,
        palette: t.palette,
        lossless: t.lossless,
        hiRes: t.hiRes,
        dolbyAtmos: t.dolbyAtmos,
        trackIds: [t.id],
      });
    } else {
      const existing = albumMap.get(t.albumId)!;
      if (!existing.trackIds.includes(t.id)) existing.trackIds.push(t.id);
    }
  });

  const rawArtists =
    artistRes.status === 'fulfilled'
      ? (
          (artistRes.value as { data?: { artists?: { items?: RawTidalArtist[] }; items?: RawTidalArtist[] } })
            ?.data?.artists?.items ??
          extractItems<RawTidalArtist>(artistRes.value)
        )
      : [];

  const artistMap = new Map<string, Artist>();
  rawArtists.forEach((ar) => {
    if (!ar?.id || !ar?.name) return;
    const id = `tidal-artist-${ar.id}`;
    const img = tidalArtistPictureUrl(ar.picture, 750);
    artistMap.set(id, {
      id,
      tidalId: ar.id,
      name: ar.name,
      artwork: img,
      heroImage: img,
      genre: 'Artist',
      monthlyListeners: 'Live Catalog',
      bio: `Streaming ${ar.name}'s discography via cherri-v3 HiFi mirrors.`,
      palette: paletteFromSeed(ar.name),
      albumIds: [],
    });
  });

  return {
    tracks,
    albums: Array.from(albumMap.values()).slice(0, 10),
    artists: Array.from(artistMap.values()).slice(0, 6),
  };
}

export async function fetchCherriPlaylist(
  uuid: string,
  genreLabel: string,
  limit = 16
): Promise<Track[]> {
  try {
    const raw = await fetchMirrorJson<unknown>('/playlist/', { id: uuid, limit }, 4);
    const items = extractItems<{ item?: RawTidalTrack } & RawTidalTrack>(raw)
      .map((entry) => (entry.item ? entry.item : entry))
      .filter((t) => Boolean(t?.id && t?.title));
    if (items.length > 0) {
      return items.slice(0, limit).map((t) => mapRawTidalTrack(t, genreLabel));
    }
  } catch {
    // Fall back to keyword search when mirror doesn't expose /playlist/
  }
  const search = await searchCherriMusic(genreLabel, limit);
  return search.tracks;
}

export async function fetchCherriAlbum(
  tidalAlbumId: string | number
): Promise<{ album: Album; tracks: Track[] } | null> {
  try {
    const raw = await fetchMirrorJson<{
      data?: RawTidalAlbum & { items?: Array<{ item?: RawTidalTrack } & RawTidalTrack> };
      album?: RawTidalAlbum;
      items?: Array<{ item?: RawTidalTrack } & RawTidalTrack>;
    }>('/album/', { id: String(tidalAlbumId) }, 5);

    const al = raw?.data ?? raw?.album;
    const rawItems = (raw?.data?.items ?? raw?.items ?? [])
      .map((entry) => (entry.item ? entry.item : entry))
      .filter((t) => Boolean(t?.id && t?.title));

    if (!al && rawItems.length === 0) return null;

    const tracks = rawItems.map((t, idx) => {
      const mapped = mapRawTidalTrack(
        {
          ...t,
          album: t.album ?? al,
        },
        'Album'
      );
      mapped.trackNumber = t.trackNumber || idx + 1;
      return mapped;
    });

    const primaryArtist = al?.artists?.[0] ?? al?.artist;
    const album: Album = {
      id: `tidal-album-${al?.id ?? tidalAlbumId}`,
      tidalId: al?.id ?? tidalAlbumId,
      title: al?.title || tracks[0]?.albumTitle || 'Album',
      artistId: primaryArtist?.id
        ? `tidal-artist-${primaryArtist.id}`
        : tracks[0]?.artistId || `tidal-artist-${tidalAlbumId}`,
      artistName: primaryArtist?.name || tracks[0]?.artistName || 'Artist',
      artwork: tidalCoverUrl(al?.cover, 640) || tracks[0]?.artwork || ARTWORKS.noriChill,
      genre: 'Lossless Album',
      year: al?.releaseDate ? Number(al.releaseDate.slice(0, 4)) || 2026 : 2026,
      editorialNote: `Full studio release powered by cherri-v3 HiFi audio sources.`,
      palette: paletteFromSeed(al?.title || String(tidalAlbumId), al?.vibrantColor),
      lossless: true,
      dolbyAtmos: (al?.audioModes ?? []).includes('DOLBY_ATMOS'),
      trackIds: tracks.map((t) => t.id),
    };

    return { album, tracks };
  } catch {
    return null;
  }
}

export async function fetchCherriArtist(
  tidalArtistId: string | number
): Promise<{ artist: Artist; tracks: Track[]; albums: Album[] } | null> {
  try {
    const raw = await fetchMirrorJson<{
      data?: RawTidalArtist & {
        artist?: RawTidalArtist;
        tracks?: RawTidalTrack[];
        albums?: RawTidalAlbum[];
      };
      artist?: RawTidalArtist;
      tracks?: RawTidalTrack[];
      albums?: RawTidalAlbum[];
    }>('/artist/', { id: String(tidalArtistId), f: String(tidalArtistId) }, 5);

    const ar = raw?.data?.artist ?? raw?.artist ?? raw?.data;
    if (!ar?.name) return null;

    const rawTracks = (raw?.data?.tracks ?? raw?.tracks ?? []).filter((t) => Boolean(t?.id && t?.title));
    let tracks = rawTracks.slice(0, 12).map((t) => mapRawTidalTrack(t, 'Top Song'));

    const rawAlbums = (raw?.data?.albums ?? raw?.albums ?? []).filter((a) => Boolean(a?.id && a?.title));
    let albums: Album[] = rawAlbums.slice(0, 10).map((al) => ({
      id: `tidal-album-${al.id}`,
      tidalId: al.id,
      title: al.title || 'Album',
      artistId: `tidal-artist-${tidalArtistId}`,
      artistName: ar.name || 'Artist',
      artwork: tidalCoverUrl(al.cover, 640),
      genre: 'Album',
      year: al.releaseDate ? Number(al.releaseDate.slice(0, 4)) || 2026 : 2026,
      editorialNote: `${al.title} by ${ar.name}`,
      palette: paletteFromSeed(al.title || '', al.vibrantColor),
      lossless: true,
      trackIds: [],
    }));

    if (tracks.length === 0 || albums.length === 0) {
      const enriched = await searchCherriMusic(ar.name, 12).catch(() => null);
      if (enriched) {
        if (tracks.length === 0) tracks = enriched.tracks;
        if (albums.length === 0) albums = enriched.albums;
      }
    }

    const hero = tidalArtistPictureUrl(ar.picture, 750);
    const artist: Artist = {
      id: `tidal-artist-${tidalArtistId}`,
      tidalId: tidalArtistId,
      name: ar.name,
      artwork: hero,
      heroImage: hero,
      genre: 'Artist · Live Catalog',
      monthlyListeners: 'Streaming Live',
      bio: `Full catalog, top songs, and albums for ${ar.name} powered by cherri-v3.`,
      palette: paletteFromSeed(ar.name),
      albumIds: albums.map((a) => a.id),
    };

    return { artist, tracks, albums };
  } catch {
    return null;
  }
}

export async function fetchCherriRecommendations(
  tidalId: string | number
): Promise<Track[]> {
  try {
    const raw = await fetchMirrorJson<{
      data?: { items?: Array<{ track?: RawTidalTrack } & RawTidalTrack> };
      items?: Array<{ track?: RawTidalTrack } & RawTidalTrack>;
    }>('/recommendations/', { id: String(tidalId) }, 4);
    const items = (raw?.data?.items ?? raw?.items ?? [])
      .map((entry) => (entry.track ? entry.track : entry))
      .filter((t) => Boolean(t?.id && t?.title));
    return items.slice(0, 10).map((t) => mapRawTidalTrack(t, 'Radio'));
  } catch {
    return [];
  }
}

/**
 * Parses standard LRC timestamps ([mm:ss.xx] line text) into word-by-word timed
 * LyricLine[] so real songs stream synchronized karaoke lyrics in nori.
 */
function parseLrcToTimedLyrics(lrc: string, trackDuration: number): LyricLine[] {
  const rawLines: Array<{ start: number; text: string }> = [];
  const lineRe = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)/;

  for (const raw of lrc.split('\n')) {
    const match = lineRe.exec(raw.trim());
    if (!match) continue;
    const mins = Number(match[1]);
    const secs = Number(match[2]);
    const msStr = (match[3] || '0').padEnd(3, '0').slice(0, 3);
    const start = mins * 60 + secs + Number(msStr) / 1000;
    const text = match[4].trim();
    rawLines.push({ start, text });
  }

  rawLines.sort((a, b) => a.start - b.start);

  return rawLines.map((entry, idx) => {
    const nextStart = rawLines[idx + 1]?.start ?? Math.max(entry.start + 4, trackDuration);
    const duration = Math.max(0.8, Math.min(10, nextStart - entry.start));
    if (!entry.text) {
      return {
        id: `lrc-${idx}`,
        start: entry.start,
        end: entry.start + duration,
        words: [],
        isInterlude: true,
      };
    }
    const rawWords = entry.text.split(/\s+/).filter(Boolean);
    const totalChars = rawWords.reduce((s, w) => s + Math.max(2, w.length), 0);
    let cursor = entry.start;
    const words = rawWords.map((w) => {
      const weight = Math.max(2, w.length) / totalChars;
      const wordDur = duration * weight;
      const start = cursor;
      const end = cursor + wordDur;
      cursor = end;
      return { text: w, start, end };
    });
    return {
      id: `lrc-${idx}`,
      start: entry.start,
      end: entry.start + duration,
      words,
    };
  });
}

const lyricsCache = new Map<string, LyricLine[]>();

/** Fetches real synchronized lyrics via LRCLIB for any live cherri-v3 track */
export async function fetchSyncedLyricsForTrack(track: Track): Promise<LyricLine[]> {
  if (track.lyrics.length > 0 && track.source !== 'tidal') return track.lyrics;
  const cached = lyricsCache.get(track.id);
  if (cached) return cached;

  const cleanTitle = track.title.replace(/\s*\([^)]*\)\s*/g, '').trim();
  const primaryArtist = track.artistName.split(',')[0].trim();

  try {
    const searchParams = new URLSearchParams({
      track_name: cleanTitle,
      artist_name: primaryArtist,
    });
    const res = await fetch(`https://lrclib.net/api/search?${searchParams.toString()}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const candidates = (await res.json()) as Array<{
        syncedLyrics?: string | null;
        plainLyrics?: string | null;
        duration?: number;
      }>;
      if (Array.isArray(candidates) && candidates.length > 0) {
        const withSynced = candidates
          .filter((c) => Boolean(c.syncedLyrics))
          .sort(
            (a, b) =>
              Math.abs((a.duration ?? track.duration) - track.duration) -
              Math.abs((b.duration ?? track.duration) - track.duration)
          );
        const bestSynced = withSynced[0];
        if (bestSynced?.syncedLyrics) {
          const parsed = parseLrcToTimedLyrics(bestSynced.syncedLyrics, track.duration);
          lyricsCache.set(track.id, parsed);
          return parsed;
        }
        const bestPlain = candidates.find((c) => Boolean(c.plainLyrics));
        if (bestPlain?.plainLyrics) {
          const lines = bestPlain.plainLyrics
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          const step = Math.max(2.5, track.duration / Math.max(1, lines.length));
          const parsed: LyricLine[] = lines.map((text, idx) => {
            const start = idx * step;
            const end = start + step;
            return {
              id: `plain-${idx}`,
              start,
              end,
              words: text.split(/\s+/).map((w, wi, arr) => ({
                text: w,
                start: start + (wi / arr.length) * step,
                end: start + ((wi + 1) / arr.length) * step,
              })),
            };
          });
          lyricsCache.set(track.id, parsed);
          return parsed;
        }
      }
    }
  } catch {
    // Graceful fallback if no lyrics exist for an instrumental/track
  }
  return [];
}

/**
 * Loads live featured music feeds using x8rr/cherri-v3's editorial playlist UUIDs
 * and popular discovery searches on the HiFi/Monochrome mirrors.
 */
export async function loadCherriInitialCatalog(): Promise<{
  hits: Track[];
  chill: Track[];
  rnb: Track[];
  electronic: Track[];
  albums: Album[];
  artists: Artist[];
}> {
  const playlists = musicSources.browsePlaylists;
  const [hitsRes, chillRes, rnbRes, elecRes] = await Promise.allSettled([
    fetchCherriPlaylist(playlists.hits, 'Top Hits', 12),
    fetchCherriPlaylist(playlists.chill, 'Chill', 10),
    fetchCherriPlaylist(playlists.rnb, 'R&B', 10),
    fetchCherriPlaylist(playlists.electronic, 'Electronic', 10),
  ]);

  const hits = hitsRes.status === 'fulfilled' ? hitsRes.value : [];
  const chill = chillRes.status === 'fulfilled' ? chillRes.value : [];
  const rnb = rnbRes.status === 'fulfilled' ? rnbRes.value : [];
  const electronic = elecRes.status === 'fulfilled' ? elecRes.value : [];

  const all = [...hits, ...rnb, ...electronic, ...chill];
  const albumMap = new Map<string, Album>();
  const artistMap = new Map<string, Artist>();

  all.forEach((t) => {
    if (!albumMap.has(t.albumId)) {
      albumMap.set(t.albumId, {
        id: t.albumId,
        tidalId: t.albumId.replace('tidal-album-', ''),
        title: t.albumTitle,
        artistId: t.artistId,
        artistName: t.artistName,
        artwork: t.artwork,
        genre: t.genre,
        year: t.year,
        kicker: t.dolbyAtmos ? 'DOLBY ATMOS' : t.hiRes ? 'HI-RES LOSSLESS' : 'LOSSLESS',
        editorialNote: `${t.albumTitle} by ${t.artistName} — streaming live via cherri-v3.`,
        palette: t.palette,
        lossless: t.lossless,
        hiRes: t.hiRes,
        dolbyAtmos: t.dolbyAtmos,
        trackIds: [t.id],
      });
    } else {
      const al = albumMap.get(t.albumId)!;
      if (!al.trackIds.includes(t.id)) al.trackIds.push(t.id);
    }

    if (!artistMap.has(t.artistId)) {
      artistMap.set(t.artistId, {
        id: t.artistId,
        tidalId: t.artistId.replace('tidal-artist-', ''),
        name: t.artistName.split(',')[0].trim(),
        artwork: t.artwork,
        heroImage: t.artwork,
        genre: t.genre,
        monthlyListeners: 'Live Catalog',
        bio: `Streaming live tracks and releases from ${t.artistName} via cherri-v3.`,
        palette: t.palette,
        albumIds: [t.albumId],
      });
    }
  });

  return {
    hits,
    chill,
    rnb,
    electronic,
    albums: Array.from(albumMap.values()),
    artists: Array.from(artistMap.values()),
  };
}
