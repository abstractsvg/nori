import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { BROWSE_CATEGORIES, CURATED_PLAYLISTS } from '../data/catalog';
import { TrackRow } from '../components/TrackRow';
import { ChevronRightIcon, PlayIcon } from '../components/SFIcons';

export const NewScreen: React.FC = () => {
  const {
    allAlbums,
    allTracks,
    liveHits,
    pushRoute,
    playTrack,
    setProfileOpen,
    setIsScrolledDown,
    settings,
  } = useNori();
  const [headerCollapsed, setHeaderCollapsed] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    setHeaderCollapsed(y > 46);
    setIsScrolledDown(y > 90);
  };

  const chartPool = liveHits.length >= 9 ? liveHits : allTracks;
  // Apple Music 3-row horizontal chart columns
  const chartColumns = [
    chartPool.slice(0, 3),
    chartPool.slice(3, 6),
    chartPool.slice(6, 9),
    chartPool.slice(9, 12),
  ].filter((c) => c.length > 0);

  const allTrackIds = chartPool.map((t) => t.id);
  const featuredAlbums = allAlbums.slice(0, 6);

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <header className={`ios-nav-bar ${headerCollapsed ? 'scrolled' : ''}`}>
        <div style={{ width: 34 }} />
        <span className="ios-nav-bar-title">New</span>
        <button
          type="button"
          className="avatar-btn"
          aria-label="Open Profile"
          onClick={() => setProfileOpen(true)}
        >
          {(settings.userName || 'A').slice(0, 1).toUpperCase()}
        </button>
      </header>

      <main className="screen-scroll" onScroll={handleScroll}>
        <div className="page-header">
          <h1 className="page-large-title">New</h1>
        </div>

        {/* Hero Featured Editorial Releases */}
        <section style={{ marginTop: 4 }}>
          <div className="h-shelf">
            {featuredAlbums.slice(0, 4).map((album) => (
              <motion.div
                key={album.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => pushRoute({ type: 'album', albumId: album.id })}
                style={{
                  flex: '0 0 calc(100% - 44px)',
                  maxWidth: 336,
                  scrollSnapAlign: 'start',
                  cursor: 'pointer',
                }}
              >
                <div className="kicker" style={{ color: 'var(--accent)', marginBottom: 3 }}>
                  {album.kicker ?? 'FEATURED RELEASE'}
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    color: 'var(--label-primary)',
                  }}
                >
                  {album.title}
                </div>
                <div
                  style={{
                    fontSize: 15,
                    color: 'var(--label-secondary)',
                    marginBottom: 10,
                  }}
                >
                  {album.artistName}
                </div>
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 204,
                    borderRadius: 14,
                    overflow: 'hidden',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <img
                    src={album.artwork}
                    alt={album.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 55%)',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'space-between',
                      padding: 14,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        color: 'rgba(255,255,255,0.88)',
                        maxWidth: '78%',
                        lineHeight: 1.32,
                      }}
                    >
                      {album.editorialNote}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      className="card-play-fab"
                      aria-label={`Play ${album.title}`}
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
              </motion.div>
            ))}
          </div>
        </section>

        {/* Top Charts — 3-Row Paginated Apple Music Track Grid */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              Top Songs: Global
              <ChevronRightIcon size={18} />
            </h2>
          </div>
          <div className="h-shelf">
            {chartColumns.map((col, colIdx) => (
              <div key={colIdx} className="chart-column">
                {col.map((track, rowIdx) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    showArtwork
                    showDivider={rowIdx < col.length - 1}
                    contextQueue={allTrackIds}
                  />
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* Latest Albums */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Latest Releases</h2>
          </div>
          <div className="h-shelf">
            {allAlbums.slice(0, 12).map((album) => (
              <motion.div
                key={`lat-${album.id}`}
                whileTap={{ scale: 0.96 }}
                className="square-card"
                onClick={() => pushRoute({ type: 'album', albumId: album.id })}
              >
                <div className="square-card-art">
                  <img src={album.artwork} alt={album.title} loading="lazy" />
                </div>
                <div className="square-card-title">{album.title}</div>
                <div className="square-card-sub">{album.artistName}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Curated Playlists */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Updated Playlists</h2>
          </div>
          <div className="h-shelf">
            {CURATED_PLAYLISTS.map((pl) => (
              <motion.div
                key={pl.id}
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

        {/* Moods & Genres */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Browse by Mood & Genre</h2>
          </div>
          <div className="two-col-grid">
            {BROWSE_CATEGORIES.map((cat) => (
              <motion.button
                key={cat.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                className="category-card"
                style={{ background: cat.gradient }}
                onClick={() => pushRoute({ type: 'category', genre: cat.genre })}
              >
                <img
                  src={cat.artwork}
                  alt=""
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.34,
                    mixBlendMode: 'luminosity',
                  }}
                />
                <span className="category-card-label">{cat.label}</span>
              </motion.button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
