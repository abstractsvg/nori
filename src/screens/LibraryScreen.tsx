import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import {
  ChevronRightIcon,
  DiscIcon,
  DownloadIcon,
  MicPersonIcon,
  MusicNoteIcon,
  PlusIcon,
  QueueListIcon,
  StarIcon,
  UploadIcon,
} from '../components/SFIcons';

export const LibraryScreen: React.FC = () => {
  const {
    pushRoute,
    favorites,
    downloaded,
    allPlaylists,
    allTracks,
    allAlbums,
    allArtists,
    recentlyPlayed,
    setCreatePlaylistOpen,
    importAudioFiles,
    setProfileOpen,
    setIsScrolledDown,
    settings,
  } = useNori();

  const [headerCollapsed, setHeaderCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    setHeaderCollapsed(y > 46);
    setIsScrolledDown(y > 90);
  };

  const menuRows = [
    {
      key: 'playlists' as const,
      label: 'Playlists',
      count: allPlaylists.length,
      icon: <QueueListIcon size={20} />,
    },
    {
      key: 'artists' as const,
      label: 'Artists',
      count: allArtists.length,
      icon: <MicPersonIcon size={20} />,
    },
    {
      key: 'albums' as const,
      label: 'Albums',
      count: allAlbums.length,
      icon: <DiscIcon size={20} />,
    },
    {
      key: 'songs' as const,
      label: 'Songs',
      count: allTracks.length,
      icon: <MusicNoteIcon size={20} />,
    },
    {
      key: 'favorites' as const,
      label: 'Favorites',
      count: favorites.length,
      icon: <StarIcon size={19} />,
    },
    {
      key: 'downloaded' as const,
      label: 'Downloaded',
      count: downloaded.length,
      icon: <DownloadIcon size={19} />,
    },
  ];

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <header className={`ios-nav-bar ${headerCollapsed ? 'scrolled' : ''}`}>
        <button
          type="button"
          onClick={() => setCreatePlaylistOpen(true)}
          style={{
            color: 'var(--accent)',
            fontSize: 15,
            fontWeight: 500,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <PlusIcon size={17} />
          <span>New</span>
        </button>
        <span className="ios-nav-bar-title">Library</span>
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
          <h1 className="page-large-title">Library</h1>
        </div>

        {/* Apple Music Signature Hairline Menu Rows */}
        <section>
          {menuRows.map((row) => (
            <motion.button
              key={row.key}
              type="button"
              whileTap={{ backgroundColor: 'var(--bg-button-secondary)' }}
              className="library-menu-row"
              onClick={() => pushRoute({ type: 'library-section', section: row.key })}
            >
              <span style={{ color: 'var(--accent)', display: 'inline-flex', width: 24 }}>
                {row.icon}
              </span>
              <div className="library-menu-row-inner">
                <span style={{ fontSize: 18, fontWeight: 400 }}>{row.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: 14, color: 'var(--label-secondary)' }}
                  >
                    {row.count}
                  </span>
                  <span style={{ color: 'var(--label-tertiary)', display: 'inline-flex' }}>
                    <ChevronRightIcon size={16} />
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </section>

        {/* Quick Actions: Create Playlist & Import Local Audio */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            padding: '18px 20px 6px',
          }}
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="ios-pill-btn"
            style={{ height: 42, fontSize: 14 }}
            onClick={() => setCreatePlaylistOpen(true)}
          >
            <PlusIcon size={16} />
            <span>New Playlist</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="ios-pill-btn"
            style={{ height: 42, fontSize: 14 }}
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadIcon size={16} />
            <span>Import Audio</span>
          </motion.button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                importAudioFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
        </div>

        {/* Recently Added 2-Column Album Grid */}
        <section className="section-block" style={{ marginTop: 20 }}>
          <div className="section-header">
            <h2 className="section-title">Recently Added</h2>
            <button
              type="button"
              className="section-action"
              onClick={() => pushRoute({ type: 'library-section', section: 'recent' })}
            >
              History ({recentlyPlayed.length})
            </button>
          </div>

          <div className="two-col-grid">
            {allAlbums.slice(0, 12).map((album) => (
              <motion.div
                key={album.id}
                whileTap={{ scale: 0.96 }}
                className="grid-card"
                onClick={() => pushRoute({ type: 'album', albumId: album.id })}
              >
                <div className="grid-card-art">
                  <img src={album.artwork} alt={album.title} loading="lazy" />
                </div>
                <div className="square-card-title">{album.title}</div>
                <div className="square-card-sub">{album.artistName}</div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
