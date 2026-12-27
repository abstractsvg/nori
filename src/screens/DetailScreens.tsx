import React, { useEffect, useMemo, useState } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { formatTime } from '../data/catalog';
import { NORI_SPRINGS } from '../design/tokens';
import { fetchCherriAlbum, fetchCherriArtist } from '../services/cherriMusic';
import type { NavRoute } from '../types/music';
import { TrackRow } from '../components/TrackRow';
import {
  CheckIcon,
  ChevronLeftIcon,
  DownloadIcon,
  LosslessWaveIcon,
  PlayIcon,
  PlusIcon,
  ShuffleIcon,
  TrashIcon,
} from '../components/SFIcons';

/**
 * Wraps any pushed detail screen with native iOS push-in transition
 * and interactive swipe-right-from-left-edge back navigation.
 */
const SwipeBackWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { popRoute } = useNori();

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 88 || info.velocity.x > 420) {
      popRoute();
    }
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={NORI_SPRINGS.push}
      drag="x"
      dragConstraints={{ left: 0, right: 320 }}
      dragElastic={{ left: 0, right: 0.3 }}
      dragDirectionLock
      onDragEnd={handleDragEnd}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 45,
        background: 'var(--bg-primary)',
        boxShadow: '-10px 0 28px rgba(0,0,0,0.32)',
      }}
    >
      {children}
    </motion.div>
  );
};

/* ==========================================================================
   Album Detail Screen (Supports offline & live cherri-v3 Tidal albums)
   ========================================================================== */
const AlbumDetailScreen: React.FC<{ albumId: string }> = ({ albumId }) => {
  const {
    popRoute,
    pushRoute,
    getAlbum,
    getTrack,
    registerDynamicItems,
    playTrack,
    isDownloaded,
    toggleDownload,
    setIsScrolledDown,
    showToast,
  } = useNori();
  const [scrolled, setScrolled] = useState(false);
  const [loadingRemote, setLoadingRemote] = useState(false);

  const album = getAlbum(albumId);

  useEffect(() => {
    if (!albumId.startsWith('tidal-album-')) return;
    if (album && album.trackIds.length > 2) return;
    const rawId = album?.tidalId ?? albumId.replace('tidal-album-', '');
    let cancelled = false;
    setLoadingRemote(true);
    void fetchCherriAlbum(rawId)
      .then((res) => {
        if (cancelled || !res) return;
        registerDynamicItems({ albums: [res.album], tracks: res.tracks });
      })
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });
    return () => {
      cancelled = true;
    };
  }, [albumId, album, registerDynamicItems]);

  if (!album) {
    return (
      <SwipeBackWrapper>
        <div style={{ padding: '110px 24px', textAlign: 'center', color: 'var(--label-secondary)' }}>
          {loadingRemote ? 'Loading album…' : 'Album not found.'}
        </div>
      </SwipeBackWrapper>
    );
  }

  const tracks = album.trackIds
    .map((id) => getTrack(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const totalSeconds = tracks.reduce((sum, t) => sum + t.duration, 0);
  const allOffline = tracks.length > 0 && tracks.every((t) => isDownloaded(t.id));

  const playAlbumShuffled = () => {
    if (tracks.length === 0) return;
    const shuffled = [...album.trackIds].sort(() => Math.random() - 0.5);
    playTrack(shuffled[0], shuffled);
    showToast(`Shuffling ${album.title}`);
  };

  return (
    <SwipeBackWrapper>
      <div style={{ position: 'relative', height: '100%' }}>
        <header className={`ios-nav-bar ${scrolled ? 'scrolled' : ''}`}>
          <button type="button" className="ios-back-btn" onClick={popRoute}>
            <ChevronLeftIcon size={22} />
            <span>Back</span>
          </button>
          <span className="ios-nav-bar-title">{album.title}</span>
          <button
            type="button"
            aria-label={allOffline ? 'Downloaded' : 'Download album'}
            onClick={() => tracks.forEach((t) => !isDownloaded(t.id) && toggleDownload(t.id))}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--bg-button-secondary)',
              color: allOffline ? 'var(--accent)' : 'var(--label-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {allOffline ? <CheckIcon size={16} /> : <DownloadIcon size={16} />}
          </button>
        </header>

        <main
          className="screen-scroll"
          onScroll={(e) => {
            const y = e.currentTarget.scrollTop;
            setScrolled(y > 220);
            setIsScrolledDown(y > 90);
          }}
        >
          {/* Clean non-glowing matte album header */}
          <div
            style={{
              position: 'relative',
              padding: '44px 20px 22px',
              textAlign: 'center',
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={NORI_SPRINGS.sheet}
              style={{
                width: 232,
                height: 232,
                margin: '0 auto 18px',
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 16px 36px rgba(0,0,0,0.34)',
              }}
            >
              <img
                src={album.artwork}
                alt={album.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </motion.div>

            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '-0.022em',
              }}
            >
              {album.title}
            </h1>
            <button
              type="button"
              onClick={() => pushRoute({ type: 'artist', artistId: album.artistId })}
              style={{
                marginTop: 4,
                fontSize: 18,
                fontWeight: 500,
                color: 'var(--accent)',
              }}
            >
              {album.artistName}
            </button>

            <div
              style={{
                marginTop: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label-secondary)',
              }}
            >
              <span>
                {album.genre.toUpperCase()} · {album.year}
              </span>
              {album.lossless && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: 'var(--bg-button-secondary)',
                    fontSize: 10,
                  }}
                >
                  <LosslessWaveIcon size={11} />
                  {album.hiRes ? 'Hi-Res' : 'Lossless'}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="ios-pill-btn"
                onClick={() => tracks[0] && playTrack(tracks[0].id, album.trackIds)}
              >
                <PlayIcon size={17} />
                <span>Play</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="ios-pill-btn"
                onClick={playAlbumShuffled}
              >
                <ShuffleIcon size={17} />
                <span>Shuffle</span>
              </motion.button>
            </div>

            <p
              style={{
                margin: '18px 4px 0',
                fontSize: 14,
                lineHeight: 1.48,
                color: 'var(--label-secondary)',
                textAlign: 'left',
              }}
            >
              {album.editorialNote}
            </p>
          </div>

          {/* Tracklist */}
          <div style={{ borderTop: '0.5px solid var(--separator)' }}>
            {loadingRemote && tracks.length === 0 ? (
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton" style={{ height: 42 }} />
                ))}
              </div>
            ) : (
              tracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  indexNumber={idx + 1}
                  showArtwork={false}
                  inset
                  showDuration
                  showDivider={idx < tracks.length - 1}
                  contextQueue={album.trackIds}
                />
              ))
            )}
          </div>

          <footer
            style={{
              padding: '18px 20px 10px',
              fontSize: 13,
              color: 'var(--label-secondary)',
              lineHeight: 1.5,
            }}
          >
            <div>
              {tracks.length} {tracks.length === 1 ? 'Song' : 'Songs'},{' '}
              {Math.max(1, Math.ceil(totalSeconds / 60))} Minutes
            </div>
            <div style={{ fontSize: 12, color: 'var(--label-tertiary)', marginTop: 2 }}>
              ℗ {album.year} {album.artistName} · nori
            </div>
          </footer>
        </main>
      </div>
    </SwipeBackWrapper>
  );
};

/* ==========================================================================
   Artist Profile Screen (iOS 27 Full-Bleed Blended Hero, Zero Glow)
   ========================================================================== */
const ArtistProfileScreen: React.FC<{ artistId: string }> = ({ artistId }) => {
  const {
    popRoute,
    pushRoute,
    getArtist,
    allTracks,
    allAlbums,
    registerDynamicItems,
    playTrack,
    setIsScrolledDown,
    showToast,
  } = useNori();
  const [scrolled, setScrolled] = useState(false);

  const artist = getArtist(artistId);

  useEffect(() => {
    if (!artistId.startsWith('tidal-artist-')) return;
    const rawId = artist?.tidalId ?? artistId.replace('tidal-artist-', '');
    let cancelled = false;
    void fetchCherriArtist(rawId).then((res) => {
      if (cancelled || !res) return;
      registerDynamicItems({
        artists: [res.artist],
        tracks: res.tracks,
        albums: res.albums,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [artistId, artist?.tidalId, registerDynamicItems]);

  if (!artist) return null;

  const artistTracks = allTracks.filter(
    (t) =>
      t.artistId === artist.id ||
      t.artistName.toLowerCase().includes(artist.name.toLowerCase())
  );
  const artistAlbums = allAlbums.filter(
    (a) =>
      a.artistId === artist.id ||
      a.artistName.toLowerCase().includes(artist.name.toLowerCase())
  );

  return (
    <SwipeBackWrapper>
      <div style={{ position: 'relative', height: '100%' }}>
        <header className={`ios-nav-bar ${scrolled ? 'scrolled' : ''}`}>
          <button
            type="button"
            className={`ios-back-btn ${scrolled ? '' : 'glass-pill-back'}`}
            onClick={popRoute}
          >
            <ChevronLeftIcon size={20} />
            <span>Back</span>
          </button>
          <span className="ios-nav-bar-title">{artist.name}</span>
          <div style={{ width: 32 }} />
        </header>

        <main
          className="screen-scroll"
          style={{ paddingTop: 0 }}
          onScroll={(e) => {
            const y = e.currentTarget.scrollTop;
            setScrolled(y > 240);
            setIsScrolledDown(y > 90);
          }}
        >
          {/* Full-Bleed Blended Hero */}
          <div style={{ position: 'relative', height: 356, overflow: 'hidden' }}>
            <img
              src={artist.heroImage}
              alt={artist.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.52) 60%, var(--bg-primary) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '0 20px 20px',
              }}
            >
              <div className="kicker" style={{ color: 'rgba(255,255,255,0.82)', marginBottom: 4 }}>
                {artist.monthlyListeners}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <h1
                  style={{
                    margin: 0,
                    fontSize: 34,
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    color: '#FFFFFF',
                    lineHeight: 1.05,
                  }}
                >
                  {artist.name}
                </h1>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  aria-label={`Play ${artist.name}`}
                  onClick={() => {
                    if (artistTracks[0]) {
                      playTrack(
                        artistTracks[0].id,
                        artistTracks.map((t) => t.id)
                      );
                    }
                  }}
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    background: 'var(--accent)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <PlayIcon size={20} />
                </motion.button>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const shuffled = [...artistTracks.map((t) => t.id)].sort(
                      () => Math.random() - 0.5
                    );
                    if (shuffled[0]) {
                      playTrack(shuffled[0], shuffled);
                      showToast(`Shuffling ${artist.name}`);
                    }
                  }}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.16)',
                    backdropFilter: 'blur(14px)',
                    color: '#FFFFFF',
                    fontSize: 13,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <ShuffleIcon size={15} />
                  <span>Shuffle Play</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* Top Songs */}
          <section className="section-block" style={{ marginTop: 12 }}>
            <div className="section-header">
              <h2 className="section-title">Top Songs</h2>
            </div>
            {artistTracks.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                inset
                showDivider={idx < artistTracks.length - 1}
                contextQueue={artistTracks.map((t) => t.id)}
              />
            ))}
          </section>

          {/* Albums */}
          {artistAlbums.length > 0 && (
            <section className="section-block">
              <div className="section-header">
                <h2 className="section-title">Albums</h2>
              </div>
              <div className="h-shelf">
                {artistAlbums.map((album) => (
                  <motion.div
                    key={album.id}
                    whileTap={{ scale: 0.96 }}
                    className="square-card"
                    onClick={() => pushRoute({ type: 'album', albumId: album.id })}
                  >
                    <div className="square-card-art">
                      <img src={album.artwork} alt={album.title} />
                    </div>
                    <div className="square-card-title">{album.title}</div>
                    <div className="square-card-sub">{album.year}</div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {/* About */}
          <section className="section-block">
            <div className="section-header">
              <h2 className="section-title">About {artist.name}</h2>
            </div>
            <div
              style={{
                margin: '0 20px',
                padding: 16,
                borderRadius: 16,
                background: 'var(--bg-elevated)',
                fontSize: 14,
                lineHeight: 1.55,
                color: 'var(--label-secondary)',
              }}
            >
              {artist.bio}
            </div>
          </section>
        </main>
      </div>
    </SwipeBackWrapper>
  );
};

/* ==========================================================================
   Playlist Detail Screen
   ========================================================================== */
const PlaylistDetailScreen: React.FC<{ playlistId: string }> = ({ playlistId }) => {
  const {
    popRoute,
    allPlaylists,
    getTrack,
    playTrack,
    deletePlaylist,
    removeTrackFromPlaylist,
    setIsScrolledDown,
    showToast,
  } = useNori();
  const [scrolled, setScrolled] = useState(false);

  const playlist = allPlaylists.find((p) => p.id === playlistId);
  if (!playlist) return null;

  const tracks = playlist.trackIds
    .map((id) => getTrack(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const totalMins = Math.max(1, Math.ceil(tracks.reduce((sum, t) => sum + t.duration, 0) / 60));

  return (
    <SwipeBackWrapper>
      <div style={{ position: 'relative', height: '100%' }}>
        <header className={`ios-nav-bar ${scrolled ? 'scrolled' : ''}`}>
          <button type="button" className="ios-back-btn" onClick={popRoute}>
            <ChevronLeftIcon size={22} />
            <span>Back</span>
          </button>
          <span className="ios-nav-bar-title">{playlist.title}</span>
          {playlist.isUserCreated ? (
            <button
              type="button"
              aria-label="Delete playlist"
              onClick={() => {
                deletePlaylist(playlist.id);
                popRoute();
              }}
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'var(--bg-button-secondary)',
                color: 'var(--accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TrashIcon size={16} />
            </button>
          ) : (
            <div style={{ width: 32 }} />
          )}
        </header>

        <main
          className="screen-scroll"
          onScroll={(e) => {
            const y = e.currentTarget.scrollTop;
            setScrolled(y > 200);
            setIsScrolledDown(y > 90);
          }}
        >
          <div style={{ padding: '44px 20px 20px', textAlign: 'center' }}>
            <div
              style={{
                width: 224,
                height: 224,
                margin: '0 auto 16px',
                borderRadius: 14,
                overflow: 'hidden',
                boxShadow: '0 16px 36px rgba(0,0,0,0.34)',
              }}
            >
              <img
                src={playlist.artwork}
                alt={playlist.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {playlist.title}
            </h1>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 600, color: 'var(--accent)' }}>
              {playlist.curator}
            </div>
            <div className="kicker" style={{ marginTop: 4 }}>
              {playlist.updatedLabel ?? 'Curated'} · {tracks.length} Songs · {totalMins} min
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="ios-pill-btn"
                onClick={() => tracks[0] && playTrack(tracks[0].id, playlist.trackIds)}
              >
                <PlayIcon size={17} />
                <span>Play</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="ios-pill-btn"
                onClick={() => {
                  const sh = [...playlist.trackIds].sort(() => Math.random() - 0.5);
                  if (sh[0]) {
                    playTrack(sh[0], sh);
                    showToast(`Shuffling ${playlist.title}`);
                  }
                }}
              >
                <ShuffleIcon size={17} />
                <span>Shuffle</span>
              </motion.button>
            </div>

            <p
              style={{
                margin: '16px 4px 0',
                fontSize: 14,
                lineHeight: 1.48,
                color: 'var(--label-secondary)',
                textAlign: 'left',
              }}
            >
              {playlist.subtitle}
            </p>
          </div>

          <div style={{ borderTop: '0.5px solid var(--separator)' }}>
            {tracks.length === 0 ? (
              <div
                style={{
                  padding: '40px 24px',
                  textAlign: 'center',
                  color: 'var(--label-secondary)',
                  fontSize: 14,
                }}
              >
                No songs yet. Tap the ••• menu on any song to add it to this playlist.
              </div>
            ) : (
              tracks.map((track, idx) => (
                <div
                  key={`${track.id}-${idx}`}
                  style={{ display: 'flex', alignItems: 'center' }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <TrackRow
                      track={track}
                      inset
                      showDivider={idx < tracks.length - 1}
                      contextQueue={playlist.trackIds}
                    />
                  </div>
                  {playlist.isUserCreated && (
                    <button
                      type="button"
                      aria-label={`Remove ${track.title}`}
                      onClick={() => removeTrackFromPlaylist(playlist.id, track.id)}
                      style={{
                        padding: '0 14px 0 4px',
                        color: 'var(--label-tertiary)',
                      }}
                    >
                      <TrashIcon size={15} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </SwipeBackWrapper>
  );
};

/* ==========================================================================
   Library Sub-Section Screen
   ========================================================================== */
const LibrarySectionScreen: React.FC<{
  section: Extract<NavRoute, { type: 'library-section' }>['section'];
}> = ({ section }) => {
  const {
    popRoute,
    pushRoute,
    allTracks,
    allAlbums,
    allArtists,
    allPlaylists,
    favorites,
    downloaded,
    recentlyPlayed,
    getTrack,
    playTrack,
    setCreatePlaylistOpen,
    setIsScrolledDown,
  } = useNori();
  const [scrolled, setScrolled] = useState(false);

  const titleMap = {
    playlists: 'Playlists',
    artists: 'Artists',
    albums: 'Albums',
    songs: 'Songs',
    favorites: 'Favorites',
    downloaded: 'Downloaded',
    recent: 'Recently Played',
  };

  const trackList = useMemo(() => {
    if (section === 'songs') return allTracks;
    if (section === 'favorites')
      return favorites
        .map((id) => getTrack(id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
    if (section === 'downloaded')
      return downloaded
        .map((id) => getTrack(id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
    if (section === 'recent')
      return recentlyPlayed
        .map((id) => getTrack(id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t));
    return [];
  }, [section, allTracks, favorites, downloaded, recentlyPlayed, getTrack]);

  return (
    <SwipeBackWrapper>
      <div style={{ position: 'relative', height: '100%' }}>
        <header className={`ios-nav-bar ${scrolled ? 'scrolled' : ''}`}>
          <button type="button" className="ios-back-btn" onClick={popRoute}>
            <ChevronLeftIcon size={22} />
            <span>Back</span>
          </button>
          <span className="ios-nav-bar-title">{titleMap[section]}</span>
          {section === 'playlists' ? (
            <button
              type="button"
              onClick={() => setCreatePlaylistOpen(true)}
              style={{ color: 'var(--accent)', display: 'inline-flex' }}
              aria-label="Create playlist"
            >
              <PlusIcon size={21} />
            </button>
          ) : (
            <div style={{ width: 32 }} />
          )}
        </header>

        <main
          className="screen-scroll"
          onScroll={(e) => {
            const y = e.currentTarget.scrollTop;
            setScrolled(y > 46);
            setIsScrolledDown(y > 90);
          }}
        >
          <div className="page-header" style={{ paddingTop: 42 }}>
            <h1 className="page-large-title">{titleMap[section]}</h1>
          </div>

          {section === 'playlists' && (
            <div style={{ padding: '4px 20px' }}>
              {allPlaylists.map((pl) => (
                <motion.button
                  key={pl.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => pushRoute({ type: 'playlist', playlistId: pl.id })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 13,
                    width: '100%',
                    padding: '9px 0',
                    borderBottom: '0.5px solid var(--separator)',
                    textAlign: 'left',
                  }}
                >
                  <img
                    src={pl.artwork}
                    alt={pl.title}
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 9,
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{pl.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--label-secondary)', marginTop: 2 }}>
                      {pl.curator} · {pl.trackIds.length} songs
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {section === 'artists' && (
            <div style={{ padding: '4px 20px' }}>
              {allArtists.map((artist) => (
                <motion.button
                  key={artist.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => pushRoute({ type: 'artist', artistId: artist.id })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 13,
                    width: '100%',
                    padding: '9px 0',
                    borderBottom: '0.5px solid var(--separator)',
                    textAlign: 'left',
                  }}
                >
                  <img
                    src={artist.heroImage}
                    alt={artist.name}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{artist.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--label-secondary)' }}>
                      {artist.genre}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}

          {section === 'albums' && (
            <div className="two-col-grid" style={{ paddingTop: 6 }}>
              {allAlbums.map((album) => (
                <motion.div
                  key={album.id}
                  whileTap={{ scale: 0.96 }}
                  className="grid-card"
                  onClick={() => pushRoute({ type: 'album', albumId: album.id })}
                >
                  <div className="grid-card-art">
                    <img src={album.artwork} alt={album.title} />
                  </div>
                  <div className="square-card-title">{album.title}</div>
                  <div className="square-card-sub">{album.artistName}</div>
                </motion.div>
              ))}
            </div>
          )}

          {['songs', 'favorites', 'downloaded', 'recent'].includes(section) && (
            <>
              {trackList.length > 0 && (
                <div style={{ display: 'flex', gap: 10, padding: '4px 20px 14px' }}>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    className="ios-pill-btn"
                    onClick={() =>
                      playTrack(
                        trackList[0].id,
                        trackList.map((t) => t.id)
                      )
                    }
                  >
                    <PlayIcon size={16} />
                    <span>Play</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    className="ios-pill-btn"
                    onClick={() => {
                      const sh = [...trackList.map((t) => t.id)].sort(() => Math.random() - 0.5);
                      if (sh[0]) playTrack(sh[0], sh);
                    }}
                  >
                    <ShuffleIcon size={16} />
                    <span>Shuffle</span>
                  </motion.button>
                </div>
              )}

              {trackList.length === 0 ? (
                <div
                  style={{
                    padding: '48px 26px',
                    textAlign: 'center',
                    color: 'var(--label-secondary)',
                    fontSize: 15,
                  }}
                >
                  Nothing here yet. Tap the star or download icon on any track to build your
                  collection.
                </div>
              ) : (
                trackList.map((track, idx) => (
                  <TrackRow
                    key={`${track.id}-${idx}`}
                    track={track}
                    inset
                    showDuration
                    showDivider={idx < trackList.length - 1}
                    contextQueue={trackList.map((t) => t.id)}
                  />
                ))
              )}
            </>
          )}
        </main>
      </div>
    </SwipeBackWrapper>
  );
};

/* ==========================================================================
   Genre / Category Browse Detail Screen
   ========================================================================== */
const CategoryScreen: React.FC<{ genre: string }> = ({ genre }) => {
  const { popRoute, pushRoute, allTracks, allAlbums, playTrack, setIsScrolledDown } = useNori();
  const [scrolled, setScrolled] = useState(false);

  const matchingTracks = allTracks.filter(
    (t) =>
      t.genre.toLowerCase().includes(genre.toLowerCase()) ||
      (genre === 'Focus' && (t.dolbyAtmos || t.genre.toLowerCase().includes('chill')))
  );
  const matchingAlbums = allAlbums.filter(
    (a) =>
      a.genre.toLowerCase().includes(genre.toLowerCase()) ||
      (genre === 'Focus' && a.dolbyAtmos)
  );

  return (
    <SwipeBackWrapper>
      <div style={{ position: 'relative', height: '100%' }}>
        <header className={`ios-nav-bar ${scrolled ? 'scrolled' : ''}`}>
          <button type="button" className="ios-back-btn" onClick={popRoute}>
            <ChevronLeftIcon size={22} />
            <span>Back</span>
          </button>
          <span className="ios-nav-bar-title">{genre}</span>
          <div style={{ width: 32 }} />
        </header>

        <main
          className="screen-scroll"
          onScroll={(e) => {
            const y = e.currentTarget.scrollTop;
            setScrolled(y > 46);
            setIsScrolledDown(y > 90);
          }}
        >
          <div className="page-header" style={{ paddingTop: 42 }}>
            <h1 className="page-large-title">{genre}</h1>
          </div>

          {matchingAlbums.length > 0 && (
            <section className="section-block" style={{ marginTop: 8 }}>
              <div className="section-header">
                <h2 className="section-title">Featured Albums</h2>
              </div>
              <div className="h-shelf">
                {matchingAlbums.map((album) => (
                  <motion.div
                    key={album.id}
                    whileTap={{ scale: 0.96 }}
                    className="square-card"
                    onClick={() => pushRoute({ type: 'album', albumId: album.id })}
                  >
                    <div className="square-card-art">
                      <img src={album.artwork} alt={album.title} />
                    </div>
                    <div className="square-card-title">{album.title}</div>
                    <div className="square-card-sub">{album.artistName}</div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          <section className="section-block">
            <div className="section-header">
              <h2 className="section-title">Essential {genre} Tracks</h2>
              {matchingTracks[0] && (
                <button
                  type="button"
                  className="section-action"
                  onClick={() =>
                    playTrack(
                      matchingTracks[0].id,
                      matchingTracks.map((t) => t.id)
                    )
                  }
                >
                  Play All
                </button>
              )}
            </div>
            {matchingTracks.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                inset
                showDuration
                showDivider={idx < matchingTracks.length - 1}
                contextQueue={matchingTracks.map((t) => t.id)}
              />
            ))}
          </section>
        </main>
      </div>
    </SwipeBackWrapper>
  );
};

export const DetailRouteRenderer: React.FC<{ route: NavRoute }> = ({ route }) => {
  switch (route.type) {
    case 'album':
      return <AlbumDetailScreen albumId={route.albumId} />;
    case 'artist':
      return <ArtistProfileScreen artistId={route.artistId} />;
    case 'playlist':
      return <PlaylistDetailScreen playlistId={route.playlistId} />;
    case 'library-section':
      return <LibrarySectionScreen section={route.section} />;
    case 'category':
      return <CategoryScreen genre={route.genre} />;
  }
};

export { formatTime };
