import React from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { formatTime } from '../data/catalog';
import type { Track } from '../types/music';
import { CheckIcon, EllipsisIcon, StarIcon } from './SFIcons';

interface TrackRowProps {
  track: Track;
  indexNumber?: number;
  showArtwork?: boolean;
  inset?: boolean;
  showDivider?: boolean;
  contextQueue?: string[];
  showDuration?: boolean;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  indexNumber,
  showArtwork = true,
  inset = false,
  showDivider = true,
  contextQueue,
  showDuration = false,
}) => {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlayPause,
    openContextMenu,
    isFavorite,
    isDownloaded,
  } = useNori();

  const isCurrent = currentTrack.id === track.id;
  const fav = isFavorite(track.id);
  const offline = isDownloaded(track.id);

  const handleRowClick = () => {
    if (isCurrent) {
      togglePlayPause();
    } else {
      playTrack(track.id, contextQueue);
    }
  };

  return (
    <motion.div
      whileTap={{ scale: 0.985 }}
      onClick={handleRowClick}
      onContextMenu={(e) => {
        e.preventDefault();
        openContextMenu(track);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleRowClick();
        }
      }}
      className={`track-row ${inset ? 'track-row-inset' : ''} ${
        showDivider ? 'track-row-divider' : ''
      }`}
    >
      {showArtwork ? (
        <div className="track-art-sm">
          <img src={track.artwork} alt={track.albumTitle} loading="lazy" />
          {isCurrent && (
            <div className="track-art-overlay">
              <div className={`eq-bars ${isPlaying ? '' : 'paused'}`}>
                <span className="eq-bar" />
                <span className="eq-bar" />
                <span className="eq-bar" />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          style={{
            width: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color: isCurrent ? 'var(--accent)' : 'var(--label-secondary)',
            fontSize: 15,
            fontWeight: 500,
          }}
          className="tabular-nums"
        >
          {isCurrent ? (
            <div className={`eq-bars accent ${isPlaying ? '' : 'paused'}`}>
              <span className="eq-bar" />
              <span className="eq-bar" />
              <span className="eq-bar" />
            </div>
          ) : (
            indexNumber ?? track.trackNumber
          )}
        </div>
      )}

      <div className="track-meta">
        <div className={`track-title ${isCurrent ? 'playing' : ''}`}>
          <span className="track-title-text">{track.title}</span>
          {track.explicit && <span className="explicit-badge">E</span>}
        </div>
        <div className="track-subtitle">
          {track.artistName}
          {showArtwork ? ` · ${track.albumTitle}` : ''}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        {fav && (
          <span style={{ color: 'var(--accent)', display: 'inline-flex', padding: '0 2px' }}>
            <StarIcon size={13} filled />
          </span>
        )}
        {offline && (
          <span
            title="Downloaded"
            style={{
              width: 15,
              height: 15,
              borderRadius: '50%',
              background: 'var(--bg-button-secondary)',
              color: 'var(--label-secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckIcon size={10} />
          </span>
        )}
        {showDuration && (
          <span
            className="tabular-nums"
            style={{ fontSize: 12, color: 'var(--label-tertiary)', marginRight: 2 }}
          >
            {formatTime(track.duration)}
          </span>
        )}
        <button
          type="button"
          className="icon-action-btn"
          aria-label={`More options for ${track.title}`}
          onClick={(e) => {
            e.stopPropagation();
            openContextMenu(track);
          }}
        >
          <EllipsisIcon size={17} />
        </button>
      </div>
    </motion.div>
  );
};
