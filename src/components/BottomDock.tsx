import React from 'react';
import { motion, type PanInfo } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { NORI_SPRINGS } from '../design/tokens';
import type { MainTab } from '../types/music';
import {
  HomeIcon,
  LibraryIcon,
  MorphPlayPauseIcon,
  NewGridIcon,
  NextIcon,
  RadioIcon,
  SearchIcon,
} from './SFIcons';

const PRIMARY_TABS: Array<{
  id: Exclude<MainTab, 'search'>;
  label: string;
  renderIcon: (filled: boolean) => React.ReactNode;
}> = [
  { id: 'home', label: 'Home', renderIcon: (f) => <HomeIcon size={21} filled={f} /> },
  { id: 'new', label: 'New', renderIcon: (f) => <NewGridIcon size={20} filled={f} /> },
  { id: 'radio', label: 'Radio', renderIcon: () => <RadioIcon size={21} /> },
  { id: 'library', label: 'Library', renderIcon: (f) => <LibraryIcon size={21} filled={f} /> },
];

export const BottomDock: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    togglePlayPause,
    nextTrack,
    prevTrack,
    openPlayer,
    activeTab,
    switchTab,
    isPlayerOpen,
    isScrolledDown,
  } = useNori();

  const progressPct =
    currentTrack.duration > 0 ? Math.min(1, currentTime / currentTrack.duration) : 0;

  // iOS 26.1 feature: swipe left/right on MiniPlayer to skip tracks, swipe up to expand
  const handleMiniPanEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -36 || info.velocity.y < -350) {
      openPlayer('artwork');
      return;
    }
    if (info.offset.x < -52 || info.velocity.x < -400) {
      nextTrack();
    } else if (info.offset.x > 52 || info.velocity.x > 400) {
      prevTrack();
    }
  };

  return (
    <div className="bottom-dock" aria-label="Playback and navigation dock">
      {/* Persistent Liquid Glass Mini-Player Pill */}
      {!isPlayerOpen && (
        <motion.div
          layoutId="nori-player-shell"
          transition={NORI_SPRINGS.player}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.22}
          onDragEnd={handleMiniPanEnd}
          whileTap={{ scale: 0.985 }}
          onClick={() => openPlayer('artwork')}
          role="button"
          tabIndex={0}
          aria-label={`Now playing ${currentTrack.title} by ${currentTrack.artistName}. Tap to open player.`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openPlayer('artwork');
            }
          }}
          className="mini-player-pill liquid-glass-elevated"
          style={{ borderRadius: 26 }}
          animate={{
            height: isScrolledDown ? 50 : 56,
            paddingLeft: isScrolledDown ? 7 : 8,
            borderRadius: 26,
          }}
        >
          <motion.div
            layoutId="nori-artwork-shared"
            transition={NORI_SPRINGS.player}
            className="mini-player-art"
            style={{
              width: isScrolledDown ? 36 : 42,
              height: isScrolledDown ? 36 : 42,
              borderRadius: isScrolledDown ? 9 : 10,
            }}
          >
            <img src={currentTrack.artwork} alt={currentTrack.albumTitle} />
          </motion.div>

          <div className="mini-player-info">
            <motion.div layoutId="nori-title-shared" className="mini-player-title">
              {currentTrack.title}
            </motion.div>
            {!isScrolledDown && (
              <div className="mini-player-artist">{currentTrack.artistName}</div>
            )}
          </div>

          {/* Per Apple WWDC25 rule: plain vibrant symbols inside glass, never glass-on-glass */}
          <div className="mini-player-controls">
            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              className="mini-ctrl-btn"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={(e) => {
                e.stopPropagation();
                togglePlayPause();
              }}
            >
              <MorphPlayPauseIcon isPlaying={isPlaying} size={22} />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              className="mini-ctrl-btn"
              aria-label="Next track"
              onClick={(e) => {
                e.stopPropagation();
                nextTrack();
              }}
            >
              <NextIcon size={21} />
            </motion.button>
          </div>

          <div className="mini-progress-hairline" aria-hidden="true">
            <div
              className="mini-progress-fill"
              style={{ transform: `scaleX(${progressPct})` }}
            />
          </div>
        </motion.div>
      )}

      {/* iOS 26 Floating Liquid Glass Tab Bar + Separated Search Pill */}
      <nav className="tab-bar-row" aria-label="Primary tabs">
        <div className="tab-bar-capsule liquid-glass">
          {PRIMARY_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => switchTab(tab.id)}
                className={`tab-item-btn ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId="nori-active-tab-pill"
                    transition={NORI_SPRINGS.tab}
                    className="tab-active-indicator"
                  />
                )}
                {tab.renderIcon(isActive)}
                <span>{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => switchTab('search')}
          aria-label="Search"
          aria-current={activeTab === 'search' ? 'page' : undefined}
          className={`search-circle-btn liquid-glass ${activeTab === 'search' ? 'active' : ''}`}
        >
          <SearchIcon size={22} />
        </motion.button>
      </nav>
    </div>
  );
};
