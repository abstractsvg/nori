import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNori } from '../context/NoriContext';
import { InfinityIcon, RepeatIcon, ShuffleIcon, TrashIcon } from './SFIcons';

export const PlaybackQueueView: React.FC = () => {
  const {
    queueIds,
    historyIds,
    getTrack,
    playTrack,
    shuffle,
    repeat,
    autoplay,
    toggleShuffle,
    cycleRepeat,
    toggleAutoplay,
    removeFromQueue,
    moveQueueItem,
    clearQueue,
  } = useNori();

  const [tab, setTab] = useState<'next' | 'history'>('next');

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* Shuffle, Repeat, Autoplay Pill Toggles */}
      <div className="queue-toggles">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          className={`queue-pill-toggle ${shuffle ? 'active' : ''}`}
          onClick={toggleShuffle}
          aria-pressed={shuffle}
        >
          <ShuffleIcon size={17} />
          <span>Shuffle</span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          className={`queue-pill-toggle ${repeat !== 'off' ? 'active' : ''}`}
          onClick={cycleRepeat}
          aria-pressed={repeat !== 'off'}
        >
          <RepeatIcon size={17} one={repeat === 'one'} />
          <span>{repeat === 'one' ? 'One' : 'Repeat'}</span>
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          className={`queue-pill-toggle ${autoplay ? 'active' : ''}`}
          onClick={toggleAutoplay}
          aria-label="Autoplay"
          aria-pressed={autoplay}
        >
          <InfinityIcon size={18} />
        </motion.button>
      </div>

      {/* Playing Next / History Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 14 }}>
          <button
            type="button"
            onClick={() => setTab('next')}
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: tab === 'next' ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
            }}
          >
            Playing Next
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: tab === 'history' ? '#FFFFFF' : 'rgba(255,255,255,0.45)',
            }}
          >
            History
          </button>
        </div>

        {tab === 'next' && queueIds.length > 0 && (
          <button
            type="button"
            onClick={clearQueue}
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.72)',
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Track List */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          paddingBottom: 24,
          scrollbarWidth: 'none',
        }}
      >
        {tab === 'next' ? (
          queueIds.length === 0 ? (
            <div
              style={{
                padding: '38px 12px',
                textAlign: 'center',
                color: 'rgba(255,255,255,0.6)',
                fontSize: 14,
              }}
            >
              {autoplay
                ? 'Queue is empty — Autoplay will keep similar tracks flowing.'
                : 'Queue is empty. Add songs from any album or playlist.'}
            </div>
          ) : (
            queueIds.map((id, idx) => {
              const track = getTrack(id);
              if (!track) return null;
              return (
                <div
                  key={`${id}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 11,
                    padding: '8px 0',
                    borderBottom: '0.5px solid rgba(255,255,255,0.12)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      removeFromQueue(idx);
                      playTrack(track.id);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 11,
                      flex: 1,
                      minWidth: 0,
                      textAlign: 'left',
                    }}
                  >
                    <img
                      src={track.artwork}
                      alt={track.title}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 7,
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: '#FFFFFF',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {track.title}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: 'rgba(255,255,255,0.62)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {track.artistName}
                      </div>
                    </div>
                  </button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <button
                      type="button"
                      aria-label="Move up"
                      disabled={idx === 0}
                      onClick={() => moveQueueItem(idx, idx - 1)}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 6,
                        background: 'rgba(255,255,255,0.1)',
                        color: idx === 0 ? 'rgba(255,255,255,0.25)' : '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      disabled={idx === queueIds.length - 1}
                      onClick={() => moveQueueItem(idx, idx + 1)}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 6,
                        background: 'rgba(255,255,255,0.1)',
                        color:
                          idx === queueIds.length - 1
                            ? 'rgba(255,255,255,0.25)'
                            : '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${track.title} from queue`}
                      onClick={() => removeFromQueue(idx)}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        color: 'rgba(255,255,255,0.6)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <TrashIcon size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          )
        ) : historyIds.length === 0 ? (
          <div
            style={{
              padding: '38px 12px',
              textAlign: 'center',
              color: 'rgba(255,255,255,0.6)',
              fontSize: 14,
            }}
          >
            No playback history yet.
          </div>
        ) : (
          historyIds.map((id, idx) => {
            const track = getTrack(id);
            if (!track) return null;
            return (
              <button
                key={`hist-${id}-${idx}`}
                type="button"
                onClick={() => playTrack(track.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 11,
                  width: '100%',
                  padding: '8px 0',
                  borderBottom: '0.5px solid rgba(255,255,255,0.12)',
                  textAlign: 'left',
                }}
              >
                <img
                  src={track.artwork}
                  alt={track.title}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 7,
                    objectFit: 'cover',
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: '#FFFFFF',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {track.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.62)' }}>
                    {track.artistName}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
