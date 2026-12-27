import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { NORI_SPRINGS } from '../design/tokens';
import {
  CheckIcon,
  DiscIcon,
  DownloadIcon,
  LyricsQuoteIcon,
  MicPersonIcon,
  PlusIcon,
  QueueListIcon,
  StarIcon,
} from './SFIcons';

export const ContextMenuSheet: React.FC = () => {
  const {
    contextTrack,
    closeContextMenu,
    isFavorite,
    toggleFavorite,
    isDownloaded,
    toggleDownload,
    playNextInQueue,
    addToQueueEnd,
    pushRoute,
    closePlayer,
    openPlayer,
    playTrack,
    currentTrack,
    setPlaylistPickerTrackId,
    playlistPickerTrackId,
    userPlaylists,
    addTrackToPlaylist,
    setCreatePlaylistOpen,
  } = useNori();

  const handleAction = (fn: () => void) => {
    fn();
    closeContextMenu();
  };

  return (
    <>
      {/* Track Context Menu with Blurred Dimmed Background */}
      <AnimatePresence>
        {contextTrack && (
          <>
            <motion.div
              key="ctx-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="scrim-backdrop"
              onClick={closeContextMenu}
            />
            <motion.div
              key="ctx-card"
              initial={{ y: 40, opacity: 0, scale: 0.94 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 36, opacity: 0, scale: 0.94 }}
              transition={NORI_SPRINGS.sheet}
              className="context-menu-card liquid-glass-elevated"
              role="menu"
              aria-label={`Actions for ${contextTrack.title}`}
            >
              {/* Track Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 16px',
                  borderBottom: '0.5px solid var(--separator-strong)',
                }}
              >
                <img
                  src={contextTrack.artwork}
                  alt={contextTrack.title}
                  style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {contextTrack.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--label-secondary)' }}>
                    {contextTrack.artistName} · {contextTrack.albumTitle}
                  </div>
                </div>
              </div>

              {/* Action Rows */}
              {[
                {
                  label: isFavorite(contextTrack.id) ? 'Undo Favorite' : 'Favorite',
                  icon: <StarIcon size={18} filled={isFavorite(contextTrack.id)} />,
                  accent: isFavorite(contextTrack.id),
                  onClick: () => toggleFavorite(contextTrack.id),
                },
                {
                  label: 'Play Next',
                  icon: <QueueListIcon size={18} />,
                  onClick: () => playNextInQueue(contextTrack.id),
                },
                {
                  label: 'Play Last',
                  icon: <PlusIcon size={18} />,
                  onClick: () => addToQueueEnd(contextTrack.id),
                },
                {
                  label: 'Add to a Playlist…',
                  icon: <PlusIcon size={18} />,
                  onClick: () => setPlaylistPickerTrackId(contextTrack.id),
                },
                {
                  label: isDownloaded(contextTrack.id) ? 'Remove Download' : 'Download',
                  icon: isDownloaded(contextTrack.id) ? (
                    <CheckIcon size={18} />
                  ) : (
                    <DownloadIcon size={18} />
                  ),
                  onClick: () => toggleDownload(contextTrack.id),
                },
                {
                  label: 'View Lyrics',
                  icon: <LyricsQuoteIcon size={18} />,
                  onClick: () => {
                    if (currentTrack.id !== contextTrack.id) {
                      playTrack(contextTrack.id);
                    }
                    openPlayer('lyrics');
                  },
                },
                {
                  label: 'Go to Album',
                  icon: <DiscIcon size={18} />,
                  onClick: () => {
                    closePlayer();
                    pushRoute({ type: 'album', albumId: contextTrack.albumId });
                  },
                },
                {
                  label: 'Go to Artist',
                  icon: <MicPersonIcon size={18} />,
                  onClick: () => {
                    closePlayer();
                    pushRoute({ type: 'artist', artistId: contextTrack.artistId });
                  },
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className="ios-grouped-row"
                  onClick={() => handleAction(item.onClick)}
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    color: item.accent ? 'var(--accent)' : 'var(--label-primary)',
                  }}
                >
                  <span>{item.label}</span>
                  <span
                    style={{
                      color: item.accent ? 'var(--accent)' : 'var(--label-secondary)',
                      display: 'inline-flex',
                    }}
                  >
                    {item.icon}
                  </span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add-to-Playlist Picker Sheet */}
      <AnimatePresence>
        {playlistPickerTrackId && (
          <>
            <motion.div
              key="pl-pick-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="scrim-backdrop"
              onClick={() => setPlaylistPickerTrackId(null)}
            />
            <motion.div
              key="pl-pick-sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={NORI_SPRINGS.sheet}
              className="ios-sheet liquid-glass-sheet"
              role="dialog"
              aria-label="Add to Playlist"
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 20px 12px',
                  borderBottom: '0.5px solid var(--separator)',
                }}
              >
                <span style={{ fontSize: 17, fontWeight: 700 }}>Add to a Playlist</span>
                <button
                  type="button"
                  onClick={() => setPlaylistPickerTrackId(null)}
                  style={{ color: 'var(--accent)', fontSize: 15, fontWeight: 600 }}
                >
                  Done
                </button>
              </div>

              <div style={{ padding: '12px 20px calc(26px + env(safe-area-inset-bottom))' }}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaylistPickerTrackId(null);
                    setCreatePlaylistOpen(true);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    width: '100%',
                    padding: '12px 0',
                    color: 'var(--accent)',
                    fontSize: 16,
                    fontWeight: 600,
                    borderBottom: '0.5px solid var(--separator)',
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 9,
                      background: 'var(--accent-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PlusIcon size={20} />
                  </div>
                  <span>New Playlist…</span>
                </button>

                {userPlaylists.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => {
                      addTrackToPlaylist(pl.id, playlistPickerTrackId);
                      setPlaylistPickerTrackId(null);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      width: '100%',
                      padding: '10px 0',
                      borderBottom: '0.5px solid var(--separator)',
                      textAlign: 'left',
                    }}
                  >
                    <img
                      src={pl.artwork}
                      alt={pl.title}
                      style={{ width: 44, height: 44, borderRadius: 9, objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{pl.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--label-secondary)' }}>
                        {pl.trackIds.length} songs
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
