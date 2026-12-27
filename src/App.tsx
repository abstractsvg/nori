import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { NoriProvider, useNori } from './context/NoriContext';
import { DEVICE_FRAMES, NORI_SPRINGS, type DeviceFrameKey } from './design/tokens';
import { AudioOutputSheet } from './components/AudioOutputSheet';
import { BottomDock } from './components/BottomDock';
import { ContextMenuSheet } from './components/ContextMenuSheet';
import { CreatePlaylistSheet } from './components/CreatePlaylistSheet';
import { NowPlayingOverlay } from './components/NowPlayingOverlay';
import { ProfileSettingsSheet } from './components/ProfileSettingsSheet';
import { SplashOnboarding } from './components/SplashOnboarding';
import { DetailRouteRenderer } from './screens/DetailScreens';
import { HomeScreen } from './screens/HomeScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { NewScreen } from './screens/NewScreen';
import { RadioScreen } from './screens/RadioScreen';
import { SearchScreen } from './screens/SearchScreen';

const NoriShell: React.FC = () => {
  const {
    activeTab,
    navStack,
    currentTrack,
    isPlaying,
    isPlayerOpen,
    openPlayer,
    toast,
    settings,
    resolvedTheme,
    updateSettings,
  } = useNori();

  const [deviceFrame, setDeviceFrame] = useState<DeviceFrameKey>('pro');
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '')
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date()
          .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
          .replace(/\s?[AP]M/, '')
      );
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const frameSpec = DEVICE_FRAMES[deviceFrame];
  const frameStyle =
    deviceFrame === 'full'
      ? undefined
      : {
          width: frameSpec.width,
          height: `min(${frameSpec.height}px, 95dvh)`,
        };

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
      <div className="nori-stage">
        {/* Discreet Desktop Preview Frame & Theme Switcher */}
        <div className="device-toolbar" aria-label="Preview controls">
          {(Object.keys(DEVICE_FRAMES) as DeviceFrameKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`device-toolbar-btn ${deviceFrame === key ? 'active' : ''}`}
              onClick={() => setDeviceFrame(key)}
            >
              {key === 'pro'
                ? '16 Pro'
                : key === 'proMax'
                  ? 'Pro Max'
                  : key === 'se'
                    ? 'SE'
                    : 'Full'}
            </button>
          ))}
          <button
            type="button"
            className="device-toolbar-btn"
            onClick={() =>
              updateSettings({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' })
            }
          >
            {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        {/* Main Mobile Viewport Frame */}
        <div
          className={`device-frame ${deviceFrame === 'full' ? 'frame-full' : ''} ${
            deviceFrame === 'se' ? 'frame-se' : ''
          }`}
          style={frameStyle}
        >
          {/* Native iOS Status Bar + Live Interactive Dynamic Island */}
          <div
            className="ios-status-bar"
            style={{ color: isPlayerOpen ? '#FFFFFF' : 'var(--label-primary)' }}
          >
            <span className="tabular-nums">{clockText}</span>

            <button
              type="button"
              className={`ios-dynamic-island ${isPlaying ? 'active-playback' : ''}`}
              aria-label="Open Now Playing from Dynamic Island"
              onClick={() => openPlayer('artwork')}
            >
              {isPlaying ? (
                <>
                  <img
                    src={currentTrack.artwork}
                    alt=""
                    style={{ width: 18, height: 18, borderRadius: 5, objectFit: 'cover' }}
                  />
                  <div className="eq-bars accent" style={{ height: 11 }}>
                    <span className="eq-bar" />
                    <span className="eq-bar" />
                    <span className="eq-bar" />
                  </div>
                </>
              ) : (
                <span />
              )}
            </button>

            <div className="ios-status-icons" aria-hidden="true">
              {/* Signal */}
              <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
                <rect x="0" y="7" width="2.6" height="4" rx="0.8" />
                <rect x="4" y="5" width="2.6" height="6" rx="0.8" />
                <rect x="8" y="2.6" width="2.6" height="8.4" rx="0.8" />
                <rect x="12" y="0" width="2.6" height="11" rx="0.8" />
              </svg>
              {/* Battery */}
              <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
                <rect
                  x="0.7"
                  y="1.2"
                  width="19.5"
                  height="9.6"
                  rx="2.6"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  opacity="0.6"
                />
                <rect x="2.2" y="2.7" width="15.5" height="6.6" rx="1.4" fill="currentColor" />
                <path
                  d="M21.5 4.2v3.6"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.6"
                />
              </svg>
            </div>
          </div>

          {/* Primary Screen Stack */}
          <div className="app-viewport">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0.72 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.72 }}
                transition={{ duration: 0.14 }}
                style={{ position: 'absolute', inset: 0 }}
              >
                {activeTab === 'home' && <HomeScreen />}
                {activeTab === 'new' && <NewScreen />}
                {activeTab === 'radio' && <RadioScreen />}
                {activeTab === 'library' && <LibraryScreen />}
                {activeTab === 'search' && <SearchScreen />}
              </motion.div>
            </AnimatePresence>

            {/* Pushed Detail Navigation Stack with Interactive Swipe-Back */}
            <AnimatePresence>
              {navStack.map((route, idx) => (
                <DetailRouteRenderer key={`${activeTab}-${idx}-${JSON.stringify(route)}`} route={route} />
              ))}
            </AnimatePresence>

            {/* Persistent Floating Mini-Player + Floating Liquid Glass Tab Bar */}
            <BottomDock />

            {/* Full-Screen Now Playing with Matched Geometry, Synced Lyrics & Queue */}
            <NowPlayingOverlay />

            {/* Native Liquid Glass Sheets & Context Menus */}
            <ContextMenuSheet />
            <CreatePlaylistSheet />
            <AudioOutputSheet />
            <ProfileSettingsSheet />

            {/* Splash & Personalization Onboarding */}
            <AnimatePresence>
              {!settings.onboardingComplete && <SplashOnboarding />}
            </AnimatePresence>

            {/* Subtle Top Glass Toast */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  key={toast}
                  initial={{ opacity: 0, y: -14, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.94 }}
                  transition={NORI_SPRINGS.snappy}
                  className="nori-toast liquid-glass-elevated"
                  role="status"
                  aria-live="polite"
                >
                  {toast}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};

export function App() {
  return (
    <NoriProvider>
      <NoriShell />
    </NoriProvider>
  );
}

export default App;
