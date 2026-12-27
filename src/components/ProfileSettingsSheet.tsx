import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { NORI_SPRINGS } from '../design/tokens';
import type { AudioQualityTier, EQPreset, ThemePreference } from '../types/music';
import { CheckIcon, LosslessWaveIcon, NoriMark, SlidersIcon } from './SFIcons';

const QUALITY_OPTIONS: Array<{ id: AudioQualityTier; label: string; detail: string }> = [
  { id: 'high-efficiency', label: 'High Efficiency', detail: 'HE-AAC · Low data usage' },
  { id: 'high-quality', label: 'High Quality', detail: 'AAC · 256 kbps' },
  { id: 'lossless', label: 'Lossless', detail: 'ALAC · 24-bit / 48 kHz' },
  { id: 'hi-res', label: 'Hi-Res Lossless', detail: 'ALAC · 24-bit / 192 kHz' },
];

const EQ_OPTIONS: Array<{ id: EQPreset; label: string }> = [
  { id: 'off', label: 'Off (Flat)' },
  { id: 'late-night', label: 'Late Night' },
  { id: 'bass-booster', label: 'Bass Booster' },
  { id: 'vocal-clarity', label: 'Vocal Clarity' },
  { id: 'acoustic', label: 'Acoustic' },
];

const IOSSwitch: React.FC<{ checked: boolean; onToggle: () => void; label: string }> = ({
  checked,
  onToggle,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`ios-switch ${checked ? 'on' : ''}`}
    onClick={onToggle}
  >
    <span className="ios-switch-thumb" />
  </button>
);

export const ProfileSettingsSheet: React.FC = () => {
  const {
    isProfileOpen,
    setProfileOpen,
    settings,
    updateSettings,
    favorites,
    downloaded,
    userPlaylists,
    resetLibraryData,
    showToast,
  } = useNori();

  const [section, setSection] = useState<'main' | 'audio' | 'eq'>('main');

  const close = () => {
    setProfileOpen(false);
    setSection('main');
  };

  return (
    <AnimatePresence>
      {isProfileOpen && (
        <>
          <motion.div
            key="prof-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="scrim-backdrop"
            onClick={close}
          />
          <motion.div
            key="prof-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={NORI_SPRINGS.sheet}
            className="ios-sheet liquid-glass-sheet"
            style={{ maxHeight: '92%' }}
            role="dialog"
            aria-label="Account and Settings"
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '15px 20px 12px',
                borderBottom: '0.5px solid var(--separator)',
              }}
            >
              {section !== 'main' ? (
                <button
                  type="button"
                  onClick={() => setSection('main')}
                  style={{ color: 'var(--accent)', fontSize: 16, fontWeight: 500 }}
                >
                  ‹ Account
                </button>
              ) : (
                <div style={{ width: 60 }} />
              )}
              <span style={{ fontSize: 16, fontWeight: 700 }}>
                {section === 'main'
                  ? 'Account'
                  : section === 'audio'
                    ? 'Audio Quality'
                    : 'Equalizer'}
              </span>
              <button
                type="button"
                onClick={close}
                style={{
                  color: 'var(--accent)',
                  fontSize: 16,
                  fontWeight: 600,
                  width: 60,
                  textAlign: 'right',
                }}
              >
                Done
              </button>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px 0 calc(30px + env(safe-area-inset-bottom))',
              }}
            >
              {section === 'main' && (
                <>
                  {/* Profile Banner Card */}
                  <div
                    style={{
                      margin: '0 20px 20px',
                      padding: 16,
                      borderRadius: 16,
                      background: 'var(--bg-elevated)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: 'linear-gradient(145deg, #FA2D48 0%, #C61737 100%)',
                        color: '#FFFFFF',
                        fontSize: 22,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {(settings.userName || 'A').slice(0, 1).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <input
                        type="text"
                        value={settings.userName}
                        onChange={(e) => updateSettings({ userName: e.target.value })}
                        aria-label="Display name"
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          fontSize: 18,
                          fontWeight: 700,
                          padding: 0,
                        }}
                      />
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--label-secondary)',
                          marginTop: 3,
                        }}
                      >
                        nori Lossless Member · {favorites.length} Favorites · {downloaded.length}{' '}
                        Downloads · {userPlaylists.length} Playlists
                      </div>
                    </div>
                  </div>

                  {/* Appearance Segmented Control */}
                  <div style={{ padding: '0 20px 20px' }}>
                    <div className="kicker" style={{ marginBottom: 8, paddingLeft: 4 }}>
                      Appearance
                    </div>
                    <div className="ios-segmented">
                      {(['dark', 'light', 'system'] as ThemePreference[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          className={`ios-segmented-btn ${settings.theme === mode ? 'active' : ''}`}
                          onClick={() => updateSettings({ theme: mode })}
                        >
                          {mode.charAt(0).toUpperCase() + mode.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Audio & Playback Settings */}
                  <div className="kicker" style={{ padding: '0 24px 8px' }}>
                    Audio & Playback
                  </div>
                  <div className="ios-grouped-list" style={{ marginBottom: 20 }}>
                    <button
                      type="button"
                      className="ios-grouped-row"
                      onClick={() => setSection('audio')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                          <LosslessWaveIcon size={18} />
                        </span>
                        <span style={{ fontSize: 15, fontWeight: 500 }}>Audio Quality</span>
                      </div>
                      <span style={{ fontSize: 14, color: 'var(--label-secondary)' }}>
                        {QUALITY_OPTIONS.find((q) => q.id === settings.audioQuality)?.label} ›
                      </span>
                    </button>

                    <button
                      type="button"
                      className="ios-grouped-row"
                      onClick={() => setSection('eq')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                          <SlidersIcon size={17} />
                        </span>
                        <span style={{ fontSize: 15, fontWeight: 500 }}>Equalizer (Live DSP)</span>
                      </div>
                      <span style={{ fontSize: 14, color: 'var(--label-secondary)' }}>
                        {EQ_OPTIONS.find((e) => e.id === settings.eqPreset)?.label} ›
                      </span>
                    </button>

                    <div className="ios-grouped-row">
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 500 }}>Dolby Atmos Spatial</div>
                        <div style={{ fontSize: 12, color: 'var(--label-secondary)' }}>
                          Three-dimensional stereo widening
                        </div>
                      </div>
                      <IOSSwitch
                        checked={settings.dolbyAtmos}
                        label="Dolby Atmos Spatial Audio"
                        onToggle={() => updateSettings({ dolbyAtmos: !settings.dolbyAtmos })}
                      />
                    </div>

                    <div className="ios-grouped-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                        <span style={{ fontWeight: 500 }}>Crossfade</span>
                        <span className="tabular-nums" style={{ color: 'var(--label-secondary)' }}>
                          {settings.crossfadeSeconds === 0 ? 'Off' : `${settings.crossfadeSeconds}s`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={12}
                        step={1}
                        value={settings.crossfadeSeconds}
                        onChange={(e) =>
                          updateSettings({ crossfadeSeconds: Number(e.target.value) })
                        }
                        style={{ accentColor: 'var(--accent)', marginTop: 6 }}
                        aria-label="Crossfade duration in seconds"
                      />
                    </div>
                  </div>

                  {/* Motion & Accessibility */}
                  <div className="kicker" style={{ padding: '0 24px 8px' }}>
                    Visual & Accessibility
                  </div>
                  <div className="ios-grouped-list" style={{ marginBottom: 20 }}>
                    <div className="ios-grouped-row">
                      <span style={{ fontSize: 15, fontWeight: 500 }}>Animated Artwork</span>
                      <IOSSwitch
                        checked={settings.animatedArtwork}
                        label="Animated Artwork"
                        onToggle={() =>
                          updateSettings({ animatedArtwork: !settings.animatedArtwork })
                        }
                      />
                    </div>
                    <div className="ios-grouped-row">
                      <span style={{ fontSize: 15, fontWeight: 500 }}>Haptic Feedback</span>
                      <IOSSwitch
                        checked={settings.hapticsEnabled}
                        label="Haptic Feedback"
                        onToggle={() =>
                          updateSettings({ hapticsEnabled: !settings.hapticsEnabled })
                        }
                      />
                    </div>
                    <div className="ios-grouped-row">
                      <span style={{ fontSize: 15, fontWeight: 500 }}>Reduce Motion</span>
                      <IOSSwitch
                        checked={settings.reduceMotion}
                        label="Reduce Motion"
                        onToggle={() =>
                          updateSettings({ reduceMotion: !settings.reduceMotion })
                        }
                      />
                    </div>
                    <div className="ios-grouped-row">
                      <span style={{ fontSize: 15, fontWeight: 500 }}>Reduce Transparency</span>
                      <IOSSwitch
                        checked={settings.reduceTransparency}
                        label="Reduce Transparency"
                        onToggle={() =>
                          updateSettings({ reduceTransparency: !settings.reduceTransparency })
                        }
                      />
                    </div>
                  </div>

                  {/* Brand & Maintenance Actions */}
                  <div className="ios-grouped-list">
                    <button
                      type="button"
                      className="ios-grouped-row"
                      onClick={() => {
                        close();
                        updateSettings({ onboardingComplete: false });
                      }}
                      style={{ color: 'var(--accent)', fontSize: 15, fontWeight: 500 }}
                    >
                      Replay Welcome & Taste Onboarding
                    </button>
                    <button
                      type="button"
                      className="ios-grouped-row"
                      onClick={resetLibraryData}
                      style={{ color: 'var(--accent)', fontSize: 15, fontWeight: 500 }}
                    >
                      Reset Local Library Data
                    </button>
                  </div>

                  <div
                    style={{
                      marginTop: 22,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      color: 'var(--label-tertiary)',
                      fontSize: 12,
                    }}
                  >
                    <NoriMark size={20} color="var(--accent)" />
                    <span>nori · Version 2.0 (Liquid Glass)</span>
                  </div>
                </>
              )}

              {section === 'audio' && (
                <div style={{ padding: '0 20px' }}>
                  <div className="ios-grouped-list" style={{ margin: '0 0 18px' }}>
                    <div className="ios-grouped-row">
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 600 }}>Lossless Audio</div>
                        <div style={{ fontSize: 12, color: 'var(--label-secondary)' }}>
                          Preserve every detail of the original studio master
                        </div>
                      </div>
                      <IOSSwitch
                        checked={settings.losslessEnabled}
                        label="Enable Lossless Audio"
                        onToggle={() =>
                          updateSettings({ losslessEnabled: !settings.losslessEnabled })
                        }
                      />
                    </div>
                  </div>

                  <div className="kicker" style={{ padding: '0 4px 8px' }}>
                    Wi-Fi Streaming Quality
                  </div>
                  <div className="ios-grouped-list" style={{ margin: 0 }}>
                    {QUALITY_OPTIONS.map((opt) => {
                      const active = settings.audioQuality === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className="ios-grouped-row"
                          onClick={() => {
                            updateSettings({
                              audioQuality: opt.id,
                              losslessEnabled: opt.id === 'lossless' || opt.id === 'hi-res',
                            });
                            showToast(`Quality: ${opt.label}`);
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 500 }}>{opt.label}</div>
                            <div style={{ fontSize: 12, color: 'var(--label-secondary)' }}>
                              {opt.detail}
                            </div>
                          </div>
                          {active && (
                            <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                              <CheckIcon size={18} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {section === 'eq' && (
                <div style={{ padding: '0 20px' }}>
                  <p
                    style={{
                      margin: '0 4px 14px',
                      fontSize: 13,
                      color: 'var(--label-secondary)',
                      lineHeight: 1.45,
                    }}
                  >
                    Real-time 3-band Web Audio EQ applied immediately to active playback.
                  </p>
                  <div className="ios-grouped-list" style={{ margin: 0 }}>
                    {EQ_OPTIONS.map((opt) => {
                      const active = settings.eqPreset === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className="ios-grouped-row"
                          onClick={() => {
                            updateSettings({ eqPreset: opt.id });
                            showToast(`EQ: ${opt.label}`);
                          }}
                        >
                          <span style={{ fontSize: 15, fontWeight: 500 }}>{opt.label}</span>
                          {active && (
                            <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                              <CheckIcon size={18} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
