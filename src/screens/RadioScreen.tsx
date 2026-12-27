import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { RADIO_STATIONS } from '../data/catalog';
import { NoriMark, PlayIcon, RadioIcon } from '../components/SFIcons';

export const RadioScreen: React.FC = () => {
  const {
    playTrack,
    showToast,
    setProfileOpen,
    setIsScrolledDown,
    settings,
    currentTrack,
    isPlaying,
    liveHits,
    liveChill,
    liveRnb,
    liveElectronic,
    allTracks,
  } = useNori();
  const [headerCollapsed, setHeaderCollapsed] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    setHeaderCollapsed(y > 46);
    setIsScrolledDown(y > 90);
  };

  const getStationQueue = (station: (typeof RADIO_STATIONS)[number]): string[] => {
    if (station.id === 'radio-nori-1' && liveHits.length > 0) return liveHits.map((t) => t.id);
    if (station.id === 'radio-nori-chill' && liveChill.length > 0) return liveChill.map((t) => t.id);
    if (station.id === 'radio-nori-jazz' && liveRnb.length > 0) return liveRnb.map((t) => t.id);
    if (station.id === 'radio-nori-club' && liveElectronic.length > 0)
      return liveElectronic.map((t) => t.id);
    return station.trackIds;
  };

  const tuneIn = (station: (typeof RADIO_STATIONS)[number]) => {
    const ids = getStationQueue(station);
    if (ids[0]) {
      playTrack(ids[0], ids);
      showToast(`Tuned in to ${station.name}`);
    }
  };

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <header className={`ios-nav-bar ${headerCollapsed ? 'scrolled' : ''}`}>
        <div style={{ width: 34 }} />
        <span className="ios-nav-bar-title">Radio</span>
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
          <h1 className="page-large-title">Radio</h1>
        </div>

        {/* Flagship Live Stations */}
        <section style={{ padding: '4px 20px 0', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {RADIO_STATIONS.slice(0, 2).map((station) => {
            const activeOnStation =
              isPlaying && station.trackIds.includes(currentTrack.id);
            return (
              <motion.article
                key={station.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => tuneIn(station)}
                style={{
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: 'var(--bg-elevated)',
                  boxShadow: 'var(--card-shadow)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ position: 'relative', height: 196 }}>
                  <img
                    src={station.artwork}
                    alt={station.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to bottom, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.78) 100%)',
                      padding: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          color: '#FFFFFF',
                          fontSize: 22,
                          fontWeight: 800,
                          letterSpacing: '-0.03em',
                        }}
                      >
                        <NoriMark size={22} color="#FFFFFF" />
                        <span>{station.name}</span>
                      </div>
                      <span className="live-badge">
                        <span className="live-dot" />
                        {activeOnStation ? 'ON AIR' : 'LIVE'}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            color: 'rgba(255,255,255,0.72)',
                          }}
                        >
                          {station.schedule}
                        </div>
                        <div
                          style={{
                            fontSize: 19,
                            fontWeight: 700,
                            color: '#FFFFFF',
                            marginTop: 2,
                          }}
                        >
                          {station.showTitle}
                        </div>
                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.78)' }}>
                          {station.host} · {station.tagline}
                        </div>
                      </div>

                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: '#FFFFFF',
                          color: '#000000',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <PlayIcon size={17} />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </section>

        {/* On-Demand Shows & Mixes */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Featured Shows</h2>
          </div>
          <div className="h-shelf">
            {RADIO_STATIONS.map((station) => (
              <motion.div
                key={`show-${station.id}`}
                whileTap={{ scale: 0.96 }}
                className="square-card"
                onClick={() => tuneIn(station)}
              >
                <div className="square-card-art">
                  <img src={station.artwork} alt={station.showTitle} loading="lazy" />
                </div>
                <div className="square-card-title">{station.showTitle}</div>
                <div className="square-card-sub">{station.host}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Instant Genre Stations */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Stations by Mood</h2>
          </div>
          <div className="ios-grouped-list">
            {[
              { name: 'Ambient Focus Radio', sub: 'Soft synths & piano textures', trackId: 'track-spatial-1' },
              { name: 'Late Night R&B Station', sub: 'Velvet vocals & deep chords', trackId: 'track-velvet-1' },
              { name: 'SoHo Jazz Vinyl', sub: 'Warm brass & analog grooves', trackId: 'track-mercer-1' },
              { name: 'Berlin Pulse FM', sub: 'Architectural club electronics', trackId: 'track-obsidian-1' },
            ].map((item) => (
              <motion.button
                key={item.name}
                type="button"
                whileTap={{ scale: 0.98 }}
                className="ios-grouped-row"
                onClick={() => {
                  playTrack(
                    item.trackId,
                    allTracks.map((t) => t.id)
                  );
                  showToast(`Playing ${item.name}`);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <RadioIcon size={19} />
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--label-secondary)' }}>
                      {item.sub}
                    </div>
                  </div>
                </div>
                <span style={{ color: 'var(--accent)' }}>
                  <PlayIcon size={16} />
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
