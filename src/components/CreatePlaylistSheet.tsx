import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { ARTWORKS } from '../data/artworks';
import { NORI_SPRINGS } from '../design/tokens';
import { CheckIcon } from './SFIcons';

const COVER_CHOICES = [
  ARTWORKS.solsticeGlass,
  ARTWORKS.velvetTide,
  ARTWORKS.nocturne09,
  ARTWORKS.petalStatic,
  ARTWORKS.amberVinyl,
  ARTWORKS.obsidianPulse,
  ARTWORKS.noriChill,
];

export const CreatePlaylistSheet: React.FC = () => {
  const { isCreatePlaylistOpen, setCreatePlaylistOpen, createPlaylist, allTracks, pushRoute } =
    useNori();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [artwork, setArtwork] = useState(COVER_CHOICES[0]);
  const [selectedIds, setSelectedIds] = useState<string[]>([allTracks[0]?.id].filter(Boolean));

  const toggleTrack = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreate = () => {
    const created = createPlaylist(
      title || 'My nori Mix',
      subtitle || 'Curated for late-night listening',
      artwork,
      selectedIds
    );
    setTitle('');
    setSubtitle('');
    setCreatePlaylistOpen(false);
    pushRoute({ type: 'playlist', playlistId: created.id });
  };

  return (
    <AnimatePresence>
      {isCreatePlaylistOpen && (
        <>
          <motion.div
            key="cp-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="scrim-backdrop"
            onClick={() => setCreatePlaylistOpen(false)}
          />
          <motion.div
            key="cp-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={NORI_SPRINGS.sheet}
            className="ios-sheet liquid-glass-sheet"
            role="dialog"
            aria-label="New Playlist"
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px 20px 12px',
                borderBottom: '0.5px solid var(--separator)',
              }}
            >
              <button
                type="button"
                onClick={() => setCreatePlaylistOpen(false)}
                style={{ fontSize: 16, color: 'var(--label-secondary)' }}
              >
                Cancel
              </button>
              <span style={{ fontSize: 16, fontWeight: 700 }}>New Playlist</span>
              <button
                type="button"
                onClick={handleCreate}
                style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)' }}
              >
                Create
              </button>
            </div>

            <div
              style={{
                overflowY: 'auto',
                padding: '18px 20px calc(28px + env(safe-area-inset-bottom))',
              }}
            >
              {/* Cover Preview & Picker */}
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <img
                  src={artwork}
                  alt="Selected playlist cover"
                  style={{
                    width: 132,
                    height: 132,
                    borderRadius: 14,
                    objectFit: 'cover',
                    margin: '0 auto 12px',
                    boxShadow: 'var(--art-shadow)',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                  {COVER_CHOICES.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setArtwork(src)}
                      aria-label="Select cover artwork"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 8,
                        overflow: 'hidden',
                        outline: artwork === src ? '2px solid var(--accent)' : 'none',
                        outlineOffset: 2,
                      }}
                    >
                      <img
                        src={src}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Playlist Title"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'var(--bg-input)',
                  fontSize: 16,
                  fontWeight: 600,
                  marginBottom: 10,
                }}
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Description (optional)"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'var(--bg-input)',
                  fontSize: 14,
                  marginBottom: 18,
                }}
              />

              <div className="kicker" style={{ marginBottom: 10 }}>
                Add Songs ({selectedIds.length} selected)
              </div>
              <div
                style={{
                  borderRadius: 14,
                  background: 'var(--bg-elevated)',
                  overflow: 'hidden',
                }}
              >
                {allTracks.slice(0, 10).map((track) => {
                  const chosen = selectedIds.includes(track.id);
                  return (
                    <button
                      key={track.id}
                      type="button"
                      className="ios-grouped-row"
                      onClick={() => toggleTrack(track.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <img
                          src={track.artwork}
                          alt={track.title}
                          style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover' }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {track.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--label-secondary)' }}>
                            {track.artistName}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: chosen ? 'var(--accent)' : 'var(--bg-button-secondary)',
                          color: '#FFFFFF',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {chosen && <CheckIcon size={13} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
