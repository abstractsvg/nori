import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { BROWSE_CATEGORIES } from '../data/catalog';
import { searchCherriMusic, type CherriSearchResult } from '../services/cherriMusic';
import { TrackRow } from '../components/TrackRow';
import { CloseIcon, SearchIcon } from '../components/SFIcons';

export const SearchScreen: React.FC = () => {
  const {
    allTracks,
    allAlbums,
    allArtists,
    allPlaylists,
    registerDynamicItems,
    pushRoute,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    setProfileOpen,
    setIsScrolledDown,
    settings,
  } = useNori();

  const [query, setQuery] = useState('');
  const [headerCollapsed, setHeaderCollapsed] = useState(false);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteResult, setRemoteResult] = useState<CherriSearchResult | null>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    setHeaderCollapsed(y > 46);
    setIsScrolledDown(y > 90);
  };

  const trimmed = query.trim();
  const lowered = trimmed.toLowerCase();

  // Live debounced search against x8rr/cherri-v3 HiFi music mirrors
  useEffect(() => {
    if (trimmed.length < 2) {
      setRemoteResult(null);
      setRemoteLoading(false);
      return;
    }

    let cancelled = false;
    setRemoteLoading(true);
    const timer = window.setTimeout(() => {
      void searchCherriMusic(trimmed, 16)
        .then((res) => {
          if (cancelled) return;
          registerDynamicItems({
            tracks: res.tracks,
            albums: res.albums,
            artists: res.artists,
          });
          setRemoteResult(res);
          setRemoteLoading(false);
        })
        .catch(() => {
          if (cancelled) return;
          setRemoteResult(null);
          setRemoteLoading(false);
        });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmed, registerDynamicItems]);

  const results = useMemo(() => {
    if (!lowered) return null;

    const localTracks = allTracks.filter(
      (t) =>
        t.title.toLowerCase().includes(lowered) ||
        t.artistName.toLowerCase().includes(lowered) ||
        t.albumTitle.toLowerCase().includes(lowered) ||
        t.genre.toLowerCase().includes(lowered)
    );
    const localAlbums = allAlbums.filter(
      (a) =>
        a.title.toLowerCase().includes(lowered) ||
        a.artistName.toLowerCase().includes(lowered) ||
        a.genre.toLowerCase().includes(lowered)
    );
    const localArtists = allArtists.filter(
      (a) =>
        a.name.toLowerCase().includes(lowered) || a.genre.toLowerCase().includes(lowered)
    );
    const playlists = allPlaylists.filter(
      (p) =>
        p.title.toLowerCase().includes(lowered) ||
        p.subtitle.toLowerCase().includes(lowered)
    );

    // Prioritize live cherri-v3 results, deduplicated with local matches
    const trackMap = new Map((remoteResult?.tracks ?? []).map((t) => [t.id, t]));
    localTracks.forEach((t) => {
      if (!trackMap.has(t.id)) trackMap.set(t.id, t);
    });

    const albumMap = new Map((remoteResult?.albums ?? []).map((a) => [a.id, a]));
    localAlbums.forEach((a) => {
      if (!albumMap.has(a.id)) albumMap.set(a.id, a);
    });

    const artistMap = new Map((remoteResult?.artists ?? []).map((ar) => [ar.id, ar]));
    localArtists.forEach((ar) => {
      if (!artistMap.has(ar.id)) artistMap.set(ar.id, ar);
    });

    return {
      tracks: Array.from(trackMap.values()).slice(0, 20),
      albums: Array.from(albumMap.values()).slice(0, 10),
      artists: Array.from(artistMap.values()).slice(0, 6),
      playlists,
    };
  }, [lowered, allTracks, allAlbums, allArtists, allPlaylists, remoteResult]);

  const hasResults =
    results &&
    (results.tracks.length > 0 ||
      results.albums.length > 0 ||
      results.artists.length > 0 ||
      results.playlists.length > 0);

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <header className={`ios-nav-bar ${headerCollapsed ? 'scrolled' : ''}`}>
        <div style={{ width: 34 }} />
        <span className="ios-nav-bar-title">Search</span>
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
          <h1 className="page-large-title">Search</h1>
        </div>

        {/* Native iOS Search Input */}
        <div className="ios-search-wrap">
          <div className="ios-search-bar">
            <span style={{ color: 'var(--label-secondary)', display: 'inline-flex' }}>
              <SearchIcon size={17} />
            </span>
            <input
              id="nori-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  addRecentSearch(query.trim());
                }
              }}
              placeholder="Artists, Songs, Albums, and More"
              className="ios-search-input"
              aria-label="Search music catalog"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: 'var(--label-tertiary)',
                  color: 'var(--bg-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CloseIcon size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Empty Query: Recent Searches + Browse Categories */}
        {!lowered && (
          <>
            {recentSearches.length > 0 && (
              <section style={{ marginTop: 4, marginBottom: 22 }}>
                <div className="section-header">
                  <h2 className="section-title" style={{ fontSize: 17 }}>
                    Recent Searches
                  </h2>
                  <button
                    type="button"
                    className="section-action"
                    onClick={clearRecentSearches}
                  >
                    Clear
                  </button>
                </div>
                <div style={{ padding: '0 20px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {recentSearches.map((term) => (
                    <div
                      key={term}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '7px 12px',
                        borderRadius: 999,
                        background: 'var(--bg-elevated)',
                        fontSize: 14,
                        fontWeight: 500,
                      }}
                    >
                      <button type="button" onClick={() => setQuery(term)}>
                        {term}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${term}`}
                        onClick={() => removeRecentSearch(term)}
                        style={{ color: 'var(--label-tertiary)', display: 'inline-flex' }}
                      >
                        <CloseIcon size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="section-header">
                <h2 className="section-title">Browse Categories</h2>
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
                      }}
                    />
                    <span className="category-card-label">{cat.label}</span>
                  </motion.button>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Loading Skeleton while querying cherri-v3 mirrors */}
        {lowered && remoteLoading && !hasResults && (
          <div style={{ padding: '8px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 8 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                  <div className="skeleton" style={{ height: 14, width: '62%' }} />
                  <div className="skeleton" style={{ height: 11, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Live Search Results */}
        {lowered && results && (hasResults || !remoteLoading) && (
          <div style={{ paddingBottom: 24 }}>
            {!hasResults ? (
              <div
                style={{
                  padding: '56px 28px',
                  textAlign: 'center',
                  color: 'var(--label-secondary)',
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--label-primary)' }}>
                  No Results for “{query}”
                </div>
                <p style={{ fontSize: 14, marginTop: 6 }}>
                  Try searching for an artist, song title, or album name.
                </p>
              </div>
            ) : (
              <>
                {results.artists.length > 0 && (
                  <section style={{ marginBottom: 20 }}>
                    <div className="section-header">
                      <h2 className="section-title" style={{ fontSize: 18 }}>
                        Artists
                      </h2>
                    </div>
                    <div
                      style={{
                        padding: '0 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      {results.artists.map((artist) => (
                        <motion.button
                          key={artist.id}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            addRecentSearch(artist.name);
                            pushRoute({ type: 'artist', artistId: artist.id });
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            textAlign: 'left',
                            padding: '6px 0',
                          }}
                        >
                          <img
                            src={artist.heroImage}
                            alt={artist.name}
                            style={{
                              width: 50,
                              height: 50,
                              borderRadius: '50%',
                              objectFit: 'cover',
                            }}
                          />
                          <div>
                            <div style={{ fontSize: 16, fontWeight: 600 }}>{artist.name}</div>
                            <div style={{ fontSize: 13, color: 'var(--label-secondary)' }}>
                              Artist · {artist.genre}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </section>
                )}

                {results.tracks.length > 0 && (
                  <section style={{ marginBottom: 20 }}>
                    <div className="section-header">
                      <h2 className="section-title" style={{ fontSize: 18 }}>
                        Songs
                      </h2>
                    </div>
                    {results.tracks.map((track, idx) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        inset
                        showDivider={idx < results.tracks.length - 1}
                        contextQueue={results.tracks.map((t) => t.id)}
                      />
                    ))}
                  </section>
                )}

                {results.albums.length > 0 && (
                  <section style={{ marginBottom: 20 }}>
                    <div className="section-header">
                      <h2 className="section-title" style={{ fontSize: 18 }}>
                        Albums
                      </h2>
                    </div>
                    <div className="h-shelf">
                      {results.albums.map((album) => (
                        <motion.div
                          key={album.id}
                          whileTap={{ scale: 0.96 }}
                          className="square-card"
                          onClick={() => {
                            addRecentSearch(album.title);
                            pushRoute({ type: 'album', albumId: album.id });
                          }}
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

                {results.playlists.length > 0 && (
                  <section>
                    <div className="section-header">
                      <h2 className="section-title" style={{ fontSize: 18 }}>
                        Playlists
                      </h2>
                    </div>
                    <div className="h-shelf">
                      {results.playlists.map((pl) => (
                        <motion.div
                          key={pl.id}
                          whileTap={{ scale: 0.96 }}
                          className="square-card"
                          onClick={() => pushRoute({ type: 'playlist', playlistId: pl.id })}
                        >
                          <div className="square-card-art">
                            <img src={pl.artwork} alt={pl.title} />
                          </div>
                          <div className="square-card-title">{pl.title}</div>
                          <div className="square-card-sub">{pl.curator}</div>
                        </motion.div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
