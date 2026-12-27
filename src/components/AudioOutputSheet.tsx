import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { AUDIO_OUTPUT_DEVICES } from '../data/catalog';
import { NORI_SPRINGS } from '../design/tokens';
import { AirPlayIcon, CheckIcon, CloseIcon } from './SFIcons';

export const AudioOutputSheet: React.FC = () => {
  const {
    isAudioOutputOpen,
    setAudioOutputOpen,
    selectedOutputId,
    setSelectedOutputId,
    showToast,
    isPlaying,
  } = useNori();

  return (
    <AnimatePresence>
      {isAudioOutputOpen && (
        <>
          <motion.div
            key="audio-out-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="scrim-backdrop"
            onClick={() => setAudioOutputOpen(false)}
          />
          <motion.div
            key="audio-out-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={NORI_SPRINGS.sheet}
            className="ios-sheet liquid-glass-sheet"
            role="dialog"
            aria-label="Audio Output Devices"
          >
            <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 4px' }}>
              <div
                style={{
                  width: 36,
                  height: 5,
                  borderRadius: 999,
                  background: 'var(--label-quaternary)',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 20px 14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                  <AirPlayIcon size={20} />
                </span>
                <span style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
                  Audio Output
                </span>
              </div>
              <button
                type="button"
                aria-label="Close Audio Output"
                onClick={() => setAudioOutputOpen(false)}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'var(--bg-button-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CloseIcon size={14} />
              </button>
            </div>

            <div style={{ padding: '0 20px calc(26px + env(safe-area-inset-bottom))' }}>
              <div
                style={{
                  borderRadius: 16,
                  background: 'var(--bg-elevated)',
                  overflow: 'hidden',
                }}
              >
                {AUDIO_OUTPUT_DEVICES.map((device) => {
                  const active = selectedOutputId === device.id;
                  return (
                    <motion.button
                      key={device.id}
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      className="ios-grouped-row"
                      onClick={() => {
                        setSelectedOutputId(device.id);
                        showToast(`Switched to ${device.name}`);
                        setAudioOutputOpen(false);
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: active
                              ? 'var(--accent-soft)'
                              : 'var(--bg-button-secondary)',
                            color: active ? 'var(--accent)' : 'var(--label-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {active && isPlaying ? (
                            <div className="eq-bars accent">
                              <span className="eq-bar" />
                              <span className="eq-bar" />
                              <span className="eq-bar" />
                            </div>
                          ) : (
                            <AirPlayIcon size={17} />
                          )}
                        </div>
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 600 }}>{device.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--label-secondary)' }}>
                            {device.battery
                              ? `Connected · Battery ${device.battery}`
                              : active
                                ? 'Active Output · 24-bit / 48 kHz'
                                : 'Available on Wi-Fi / AirPlay'}
                          </div>
                        </div>
                      </div>
                      {active && (
                        <span style={{ color: 'var(--accent)', display: 'inline-flex' }}>
                          <CheckIcon size={18} />
                        </span>
                      )}
                    </motion.button>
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
