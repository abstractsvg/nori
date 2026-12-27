import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { AUDIO_OUTPUT_DEVICES, formatTime } from '../data/catalog';
import { NORI_SPRINGS } from '../design/tokens';
import { PlaybackQueueView } from './PlaybackQueueView';
import {
  AirPlayIcon,
  EllipsisIcon,
  LosslessWaveIcon,
  LyricsQuoteIcon,
  MorphPlayPauseIcon,
  NextIcon,
  PrevIcon,
  QueueListIcon,
  StarIcon,
  VolumeHighIcon,
  VolumeLowIcon,
} from './SFIcons';
import { SyncedLyricsView } from './SyncedLyricsView';

interface ScrubBarProps {
  value: number; // 0..1
  onChange: (ratio: number) => void;
  ariaLabel: string;
}

const InteractiveSlider: React.FC<ScrubBarProps> = ({ value, onChange, ariaLabel }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const computeRatio = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return value;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={`np-slider-track ${dragging ? 'dragging' : ''}`}
      onPointerDown={(e) => {
        e.stopPropagation();
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        onChange(computeRatio(e.clientX));
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        e.stopPropagation();
        onChange(computeRatio(e.clientX));
      }}
      onPointerUp={(e) => {
        if (!dragging) return;
        e.stopPropagation();
        setDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onChange(Math.min(1, value + 0.05));
        if (e.key === 'ArrowLeft') onChange(Math.max(0, value - 0.05));
      }}
    >
      <div className="np-slider-rail">
        <div className="np-slider-fill" style={{ width: `${value * 100}%` }} />
      </div>
    </div>
  );
};

export const NowPlayingOverlay: React.FC = () => {
  const {
    isPlayerOpen,
    closePlayer,
    playerViewMode,
    setPlayerViewMode,
    currentTrack,
    isPlaying,
    currentTime,
    volume,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    isFavorite,
    toggleFavorite,
    openContextMenu,
    setAudioOutputOpen,
    selectedOutputId,
    settings,
    pushRoute,
  } = useNori();

  const [showQualityDetail, setShowQualityDetail] = useState(false);

  const dragY = useMotionValue(0);
  const overlayScale = useTransform(dragY, [0, 320], [1, 0.92]);
  const overlayRadius = useTransform(dragY, [0, 140], [0, 34]);

  const handleDismissDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 520) {
      closePlayer();
    }
    dragY.set(0);
  };

  const progress =
    currentTrack.duration > 0 ? Math.min(1, currentTime / currentTrack.duration) : 0;
  const remaining = Math.max(0, currentTrack.duration - currentTime);
  const fav = isFavorite(currentTrack.id);
  const activeDevice = AUDIO_OUTPUT_DEVICES.find((d) => d.id === selectedOutputId);

  const qualityLabel =
    settings.dolbyAtmos && currentTrack.dolbyAtmos
      ? 'Dolby Atmos'
      : settings.audioQuality === 'hi-res' && currentTrack.hiRes
        ? 'Hi-Res Lossless'
        : settings.losslessEnabled
          ? 'Lossless'
          : 'AAC 256 kbps';

  const qualityDetailText =
    qualityLabel === 'Dolby Atmos'
      ? 'Spatial Audio · 24-bit / 48 kHz'
      : qualityLabel === 'Hi-Res Lossless'
        ? 'ALAC · 24-bit / 192 kHz'
        : qualityLabel === 'Lossless'
          ? 'ALAC · 24-bit / 48 kHz'
          : 'High Efficiency AAC · 256 kbps';

  const [, c2] = currentTrack.palette;

  return (
    <AnimatePresence>
      {isPlayerOpen && (
        <motion.section
          key="now-playing-overlay"
          layoutId="nori-player-shell"
          transition={NORI_SPRINGS.player}
          drag={playerViewMode === 'artwork' ? 'y' : false}
          dragConstraints={{ top: 0, bottom: 420 }}
          dragElastic={{ top: 0.04, bottom: 0.45 }}
          onDragEnd={handleDismissDragEnd}
          style={{
            y: dragY,
            scale: overlayScale,
            borderRadius: overlayRadius,
            background: `linear-gradient(180deg, ${c2} 0%, #121216 54%, #09090B 100%)`,
          }}
          className="now-playing-overlay"
          aria-label="Now Playing"
        >
          <div className="np-content">
            {/* Top Swipe-Down Grabber */}
            <div
              className="np-grabber-wrap"
              role="button"
              tabIndex={0}
              aria-label="Minimize Now Playing"
              onClick={closePlayer}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') closePlayer();
              }}
            >
              <div className="np-grabber" />
            </div>

            {/* Compact Header when viewing Lyrics or Queue */}
            {playerViewMode !== 'artwork' && (
              <div className="np-compact-header">
                <motion.div
                  layoutId="nori-artwork-shared"
                  transition={NORI_SPRINGS.player}
                  className="np-compact-art"
                  onClick={() => setPlayerViewMode('artwork')}
                  style={{ cursor: 'pointer' }}
                >
                  <img src={currentTrack.artwork} alt={currentTrack.albumTitle} />
                </motion.div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <motion.div
                    layoutId="nori-title-shared"
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {currentTrack.title}
                  </motion.div>
                  <div
                    style={{
                      fontSize: 14,
                      color: 'rgba(255,255,255,0.68)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {currentTrack.artistName}
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.82 }}
                  className="np-round-btn"
                  aria-label={fav ? 'Unfavorite' : 'Favorite'}
                  onClick={() => toggleFavorite(currentTrack.id)}
                  style={{ color: fav ? '#FA2D48' : '#FFFFFF' }}
                >
                  <StarIcon size={16} filled={fav} />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.82 }}
                  className="np-round-btn"
                  aria-label="More options"
                  onClick={() => openContextMenu(currentTrack)}
                >
                  <EllipsisIcon size={16} />
                </motion.button>
              </div>
            )}

            {/* Main Mode Content */}
            {playerViewMode === 'artwork' && (
              <>
                <div className="np-artwork-stage">
                  <motion.div
                    layoutId="nori-artwork-shared"
                    animate={{
                      scale: isPlaying ? 1 : 0.84,
                      borderRadius: isPlaying ? 14 : 12,
                    }}
                    transition={NORI_SPRINGS.artwork}
                    className="np-artwork-frame"
                  >
                    <img src={currentTrack.artwork} alt={currentTrack.albumTitle} />
                  </motion.div>
                </div>

                {/* Title, Artist, Favorite & More Row */}
                <div className="np-meta-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <motion.div layoutId="nori-title-shared" className="np-song-title">
                      {currentTrack.title}
                    </motion.div>
                    <button
                      type="button"
                      className="np-song-artist"
                      onClick={() => {
                        closePlayer();
                        pushRoute({ type: 'artist', artistId: currentTrack.artistId });
                      }}
                    >
                      {currentTrack.artistName}
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.78 }}
                      animate={{ scale: fav ? [1, 1.24, 1] : 1 }}
                      transition={{ duration: 0.3 }}
                      className="np-round-btn"
                      aria-label={fav ? 'Remove from Favorites' : 'Add to Favorites'}
                      onClick={() => toggleFavorite(currentTrack.id)}
                      style={{ color: fav ? '#FA2D48' : 'rgba(255,255,255,0.9)' }}
                    >
                      <StarIcon size={16} filled={fav} />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.84 }}
                      className="np-round-btn"
                      aria-label="Track options"
                      onClick={() => openContextMenu(currentTrack)}
                    >
                      <EllipsisIcon size={17} />
                    </motion.button>
                  </div>
                </div>
              </>
            )}

            {playerViewMode === 'lyrics' && (
              <SyncedLyricsView lyrics={currentTrack.lyrics} currentTime={currentTime} />
            )}

            {playerViewMode === 'queue' && <PlaybackQueueView />}

            {/* Interactive Playback Scrubber & Lossless Quality Indicator */}
            <div style={{ position: 'relative', marginTop: playerViewMode === 'artwork' ? 0 : 8 }}>
              <InteractiveSlider
                value={progress}
                onChange={(ratio) => seekTo(ratio * currentTrack.duration)}
                ariaLabel="Playback progress"
              />
              <div className="np-time-row tabular-nums">
                <span>{formatTime(currentTime)}</span>
                <button
                  type="button"
                  className="quality-pill"
                  onClick={() => setShowQualityDetail((s) => !s)}
                >
                  <LosslessWaveIcon size={12} />
                  <span>{qualityLabel}</span>
                </button>
                <span>-{formatTime(remaining)}</span>
              </div>

              <AnimatePresence>
                {showQualityDetail && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.94 }}
                    onClick={() => setShowQualityDetail(false)}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      bottom: 28,
                      transform: 'translateX(-50%)',
                      padding: '8px 14px',
                      borderRadius: 12,
                      background: 'rgba(18, 18, 22, 0.92)',
                      backdropFilter: 'blur(20px)',
                      border: '0.5px solid rgba(255,255,255,0.2)',
                      fontSize: 12,
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
                    }}
                  >
                    {qualityDetailText}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Primary Transport Controls */}
            <div
              className="np-transport"
              style={{
                padding: playerViewMode === 'artwork' ? '16px 8px 18px' : '8px 8px 10px',
              }}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.82 }}
                className="np-transport-btn"
                aria-label="Previous track"
                onClick={prevTrack}
              >
                <PrevIcon size={32} />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.84 }}
                className="np-transport-btn np-play-btn"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                onClick={togglePlayPause}
              >
                <MorphPlayPauseIcon isPlaying={isPlaying} size={42} />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.82 }}
                className="np-transport-btn"
                aria-label="Next track"
                onClick={nextTrack}
              >
                <NextIcon size={32} />
              </motion.button>
            </div>

            {/* Interactive Volume Slider (shown on main artwork view) */}
            {playerViewMode === 'artwork' && (
              <div className="np-volume-row">
                <button
                  type="button"
                  aria-label="Mute volume"
                  onClick={() => setVolume(0)}
                  style={{ color: 'rgba(255,255,255,0.68)', display: 'inline-flex' }}
                >
                  <VolumeLowIcon size={16} />
                </button>
                <div style={{ flex: 1 }}>
                  <InteractiveSlider
                    value={volume}
                    onChange={setVolume}
                    ariaLabel="Volume"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Max volume"
                  onClick={() => setVolume(1)}
                  style={{ color: 'rgba(255,255,255,0.68)', display: 'inline-flex' }}
                >
                  <VolumeHighIcon size={16} />
                </button>
              </div>
            )}

            {/* Bottom Utility Row: Lyrics, Audio Output, Playback Queue */}
            <div className="np-bottom-actions">
              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                className={`np-mode-btn ${playerViewMode === 'lyrics' ? 'active' : ''}`}
                aria-label="Toggle synchronized lyrics"
                aria-pressed={playerViewMode === 'lyrics'}
                onClick={() =>
                  setPlayerViewMode(playerViewMode === 'lyrics' ? 'artwork' : 'lyrics')
                }
              >
                <LyricsQuoteIcon size={21} />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                className="np-mode-btn"
                aria-label={`Audio output: ${activeDevice?.name ?? 'iPhone'}`}
                onClick={() => setAudioOutputOpen(true)}
                style={{ flexDirection: 'column', gap: 1, width: 'auto', padding: '0 12px' }}
              >
                <AirPlayIcon size={20} />
                <span style={{ fontSize: 10, fontWeight: 600, opacity: 0.78 }}>
                  {activeDevice?.name === 'iPhone' ? 'AirPlay' : activeDevice?.name.split(' ')[0]}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.86 }}
                className={`np-mode-btn ${playerViewMode === 'queue' ? 'active' : ''}`}
                aria-label="Toggle playback queue"
                aria-pressed={playerViewMode === 'queue'}
                onClick={() =>
                  setPlayerViewMode(playerViewMode === 'queue' ? 'artwork' : 'queue')
                }
              >
                <QueueListIcon size={21} />
              </motion.button>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
