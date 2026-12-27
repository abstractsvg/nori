import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { CURATED_PLAYLISTS } from '../data/catalog';
import { ChevronRightIcon, PlayIcon } from '../components/SFIcons';

export const HomeScreen: React.FC = () => {
  const {
    settings,
    allAlbums,
    allArtists,
    recentlyPlayed,
    getTrack,
    playTrack,
    pushRoute,
    setProfileOpen,
    setIsScrolledDown,
    allPlaylists,
  } = useNori();

  const [headerCollapsed, setHeaderCollapsed] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    setHeaderCollapsed(y > 46);
    setIsScrolledDown(y > 90);
  };

  // Prioritize albums matching the user's selected onboarding genres in Top Picks
  const topPicks = useMemo(() => {
    const preferred = allAlbums.filter((a) => settings.favoriteGenres.includes(a.genre));
    const others = allAlbums.filter((a) => !settings.favoriteGenres.includes(a.genre));
    return [...preferred, ...others].slice(0, 6);
  }, [allAlbums, settings.favoriteGenres]);

  const recentTracks = useMemo(
    () => recentlyPlayed.map((id) => getTrack(id)).filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [recentlyPlayed, getTrack]
  );

  const initials = (settings.userName || 'A').slice(0, 1).toUpperCase();

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <header className={`ios-nav-bar ${headerCollapsed ? 'scrolled' : ''}`}>
        <div style={{ width: 34 }} />
        <span className="ios-nav-bar-title">Home</span>
        <button
          type="button"
          className="avatar-btn"
          aria-label="Open Profile and Settings"
          onClick={() => setProfileOpen(true)}
        >
          {initials}
        </button>
      </header>

      <main className="screen-scroll" onScroll={handleScroll}>
        <div className="page-header">
          <h1 className="page-large-title">Home</h1>
        </div>

        {/* Top Picks for You — Signature Apple Music Editorial Tall Cards */}
        <section className="section-block" style={{ marginTop: 6 }}>
          <div className="section-header">
            <h2 className="section-title">Top Picks for You</h2>
          </div>

          <div className="h-shelf">
            {topPicks.map((album) => (
              <motion.article
                key={album.id}
                whileTap={{ scale: 0.97 }}
                className="editorial-card"
                onClick={() => pushRoute({ type: 'album', albumId: album.id })}
              >
                <span className="kicker">{album.kicker ?? 'Recommended'}</span>
                <div className="editorial-card-media">
                  <img src={album.artwork} alt={album.title} />
                  <div className="editorial-card-scrim">
                    <span className="editorial-card-badge">
                      {album.dolbyAtmos ? 'Dolby Atmos' : 'Lossless'}
                    </span>
                    <div className="editorial-card-footer">
                      <div style={{ minWidth: 0 }}>
                        <div className="editorial-card-title">{album.title}</div>
                        <div className="editorial-card-subtitle">
                          {album.artistName} · {album.editorialNote}
                        </div>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        aria-label={`Play ${album.title}`}
                        className="card-play-fab"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (album.trackIds[0]) {
                            playTrack(album.trackIds[0], album.trackIds);
                          }
                        }}
                      >
                        <PlayIcon size={15} />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* Recently Played */}
        <section className="section-block">
          <div className="section-header">
            <button
              type="button"
              className="section-title"
              onClick={() => pushRoute({ type: 'library-section', section: 'recent' })}
            >
              Recently Played
              <ChevronRightIcon size={18} />
            </button>
          </div>
          <div className="h-shelf">
            {recentTracks.slice(0, 8).map((track) => (
              <motion.div
                key={track.id}
                whileTap={{ scale: 0.96 }}
                className="square-card"
                onClick={() => playTrack(track.id)}
              >
                <div className="square-card-art">
                  <img src={track.artwork} alt={track.title} loading="lazy" />
                </div>
                <div className="square-card-title">{track.title}</div>
                <div className="square-card-sub">{track.artistName}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Made for You — Personal Mixes */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Made for {settings.userName || 'You'}</h2>
          </div>
          <div className="h-shelf">
            {allPlaylists.slice(0, 6).map((pl) => (
              <motion.div
                key={pl.id}
                whileTap={{ scale: 0.96 }}
                className="square-card"
                onClick={() => pushRoute({ type: 'playlist', playlistId: pl.id })}
              >
                <div className="square-card-art">
                  <img src={pl.artwork} alt={pl.title} loading="lazy" />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to top, rgba(0,0,0,0.68) 0%, transparent 55%)',
                      display: 'flex',
                      alignItems: 'flex-end',
                      padding: 10,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#FFFFFF',
                        letterSpacing: '-0.015em',
                      }}
                    >
                      {pl.title}
                    </span>
                  </div>
                </div>
                <div className="square-card-title">{pl.title}</div>
                <div className="square-card-sub">{pl.curator}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Artists You Follow */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Artists in Rotation</h2>
          </div>
          <div className="h-shelf">
            {allArtists.slice(0, 10).map((artist) => (
              <motion.div
                key={artist.id}
                whileTap={{ scale: 0.95 }}
                style={{
                  flex: '0 0 112px',
                  scrollSnapAlign: 'start',
                  textAlign: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => pushRoute({ type: 'artist', artistId: artist.id })}
              >
                <div
                  style={{
                    width: 112,
                    height: 112,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    boxShadow: 'var(--art-shadow)',
                    marginBottom: 8,
                    background: 'var(--bg-elevated)',
                  }}
                >
                  <img
                    src={artist.heroImage}
                    alt={artist.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div className="square-card-title">{artist.name}</div>
                <div className="square-card-sub" style={{ fontSize: 11 }}>
                  {artist.genre.split(' · ')[0]}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Curated Replay & Spatial */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Spatial Audio Spotlight</h2>
          </div>
          <div className="h-shelf">
            {CURATED_PLAYLISTS.slice(1).map((pl) => (
              <motion.div
                key={`sp-${pl.id}`}
                whileTap={{ scale: 0.96 }}
                className="square-card"
                onClick={() => pushRoute({ type: 'playlist', playlistId: pl.id })}
              >
                <div className="square-card-art">
                  <img src={pl.artwork} alt={pl.title} loading="lazy" />
                </div>
                <div className="square-card-title">{pl.title}</div>
                <div className="square-card-sub">{pl.updatedLabel}</div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
