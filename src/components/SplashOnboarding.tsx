import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { ARTWORKS } from '../data/artworks';
import { NORI_SPRINGS } from '../design/tokens';
import { CheckIcon, NoriMark } from './SFIcons';

const GENRE_CHOICES = [
  'Electronic',
  'R&B',
  'Ambient',
  'Jazz',
  'Indie',
  'Focus',
  'Spatial Audio',
  'Classical',
];

export const SplashOnboarding: React.FC = () => {
  const { settings, updateSettings } = useNori();
  const [phase, setPhase] = useState<'splash' | 'welcome' | 'taste'>('splash');
  const [selectedGenres, setSelectedGenres] = useState<string[]>(settings.favoriteGenres);

  useEffect(() => {
    if (settings.onboardingComplete) return;
    const timer = window.setTimeout(() => {
      setPhase('welcome');
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [settings.onboardingComplete]);

  if (settings.onboardingComplete) return null;

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const finish = () => {
    updateSettings({
      favoriteGenres: selectedGenres.length > 0 ? selectedGenres : ['Electronic', 'R&B'],
      onboardingComplete: true,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 140,
        background: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <AnimatePresence mode="wait">
        {phase === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={NORI_SPRINGS.player}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 22,
                background: 'linear-gradient(145deg, #FA2D48 0%, #C81637 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <NoriMark size={48} color="#FFFFFF" />
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: '-0.04em',
                color: 'var(--label-primary)',
              }}
            >
              nori
            </div>
          </motion.div>
        )}

        {phase === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={NORI_SPRINGS.sheet}
            style={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '72px 26px calc(32px + env(safe-area-inset-bottom))',
            }}
          >
            <div>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  background: 'linear-gradient(145deg, #FA2D48 0%, #C81637 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                }}
              >
                <NoriMark size={32} color="#FFFFFF" />
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: 36,
                  fontWeight: 800,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.08,
                }}
              >
                Welcome to{' '}
                <span style={{ color: 'var(--accent)' }}>nori</span>
              </h1>
              <p
                style={{
                  margin: '14px 0 0',
                  fontSize: 16,
                  lineHeight: 1.48,
                  color: 'var(--label-secondary)',
                }}
              >
                Lossless sound, spatial immersion, and fluid word-by-word lyrics crafted for
                uninterrupted listening.
              </p>

              {/* Editorial preview strip */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 10,
                  marginTop: 30,
                }}
              >
                {[
                  ARTWORKS.solsticeGlass,
                  ARTWORKS.velvetTide,
                  ARTWORKS.nocturne09,
                ].map((src, i) => (
                  <motion.div
                    key={src}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...NORI_SPRINGS.sheet, delay: 0.08 * i }}
                    style={{
                      borderRadius: 12,
                      overflow: 'hidden',
                      aspectRatio: '1 / 1',
                      boxShadow: 'var(--art-shadow)',
                    }}
                  >
                    <img
                      src={src}
                      alt="Featured album artwork"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </motion.div>
                ))}
              </div>

              {/* Appearance quick toggle */}
              <div style={{ marginTop: 28 }}>
                <div className="kicker" style={{ marginBottom: 10 }}>
                  Appearance
                </div>
                <div className="ios-segmented">
                  {(['dark', 'light', 'system'] as const).map((mode) => (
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
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="ios-pill-btn primary"
                style={{ flex: 'none', height: 52, borderRadius: 15, fontSize: 16 }}
                onClick={() => setPhase('taste')}
              >
                Personalize Your Taste
              </motion.button>
              <button
                type="button"
                onClick={finish}
                style={{
                  padding: '10px',
                  fontSize: 14,
                  fontWeight: 500,
                  color: 'var(--label-secondary)',
                }}
              >
                Skip for Now
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'taste' && (
          <motion.div
            key="taste"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={NORI_SPRINGS.sheet}
            style={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '72px 26px calc(32px + env(safe-area-inset-bottom))',
            }}
          >
            <div>
              <div className="kicker" style={{ color: 'var(--accent)', marginBottom: 8 }}>
                Tell us what you love
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 30,
                  fontWeight: 700,
                  letterSpacing: '-0.028em',
                  lineHeight: 1.12,
                }}
              >
                Pick a few genres
              </h1>
              <p
                style={{
                  margin: '10px 0 24px',
                  fontSize: 15,
                  color: 'var(--label-secondary)',
                  lineHeight: 1.45,
                }}
              >
                nori uses your picks to shape Top Picks, Radio, and your personal mixes.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {GENRE_CHOICES.map((genre) => {
                  const active = selectedGenres.includes(genre);
                  return (
                    <motion.button
                      key={genre}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => toggleGenre(genre)}
                      style={{
                        padding: '12px 18px',
                        borderRadius: 999,
                        fontSize: 15,
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: active ? 'var(--accent)' : 'var(--bg-elevated)',
                        color: active ? '#FFFFFF' : 'var(--label-primary)',
                        border: active
                          ? '0.5px solid rgba(255,255,255,0.22)'
                          : '0.5px solid var(--separator)',
                      }}
                    >
                      {active && <CheckIcon size={15} />}
                      {genre}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="ios-pill-btn primary"
              style={{ flex: 'none', height: 52, borderRadius: 15, fontSize: 16 }}
              onClick={finish}
            >
              Start Listening
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
