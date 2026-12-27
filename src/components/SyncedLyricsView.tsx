import React, { useEffect, useRef, useState } from 'react';
import { useNori } from '../context/NoriContext';
import type { LyricLine } from '../types/music';

interface SyncedLyricsViewProps {
  lyrics: LyricLine[];
  currentTime: number;
}

export const SyncedLyricsView: React.FC<SyncedLyricsViewProps> = ({
  lyrics,
  currentTime,
}) => {
  const { seekTo, isPlaying, togglePlayPause } = useNori();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [userScrolling, setUserScrolling] = useState(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  const activeIndex = lyrics.findIndex(
    (line) => currentTime >= line.start && currentTime < line.end
  );
  const resolvedActive =
    activeIndex >= 0
      ? activeIndex
      : lyrics.length > 0 && currentTime >= lyrics[lyrics.length - 1].end
        ? lyrics.length - 1
        : 0;

  useEffect(() => {
    if (userScrolling) return;
    const activeLine = lyrics[resolvedActive];
    if (!activeLine) return;
    const el = lineRefs.current.get(activeLine.id);
    const container = scrollRef.current;
    if (el && container) {
      const targetTop = el.offsetTop - container.clientHeight * 0.28;
      container.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      });
    }
  }, [resolvedActive, lyrics, userScrolling]);

  const handleManualScroll = () => {
    setUserScrolling(true);
    if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = window.setTimeout(() => {
      setUserScrolling(false);
    }, 3200);
  };

  if (lyrics.length === 0) {
    return (
      <div
        className="lyrics-scroll"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          color: 'rgba(255, 255, 255, 0.56)',
          fontSize: 16,
          fontWeight: 500,
          padding: '0 24px',
        }}
      >
        Synchronized lyrics unavailable for this track.
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      onWheel={handleManualScroll}
      onTouchMove={handleManualScroll}
      className={`lyrics-scroll ${userScrolling ? 'user-scrolling' : ''}`}
      aria-label="Synchronized lyrics"
    >
      {lyrics.map((line, idx) => {
        const isActive = idx === resolvedActive;
        const isPast = idx < resolvedActive;

        if (line.isInterlude) {
          return (
            <button
              key={line.id}
              ref={(node) => {
                if (node) lineRefs.current.set(line.id, node);
                else lineRefs.current.delete(line.id);
              }}
              type="button"
              onClick={() => {
                seekTo(line.start);
                if (!isPlaying) togglePlayPause();
              }}
              aria-label="Instrumental interlude — tap to seek"
              style={{
                display: 'block',
                opacity: isActive ? 1 : 0.25,
                transition: 'opacity 0.35s ease',
              }}
            >
              <span className="interlude-dots">
                <span className="interlude-dot" />
                <span className="interlude-dot" />
                <span className="interlude-dot" />
              </span>
            </button>
          );
        }

        return (
          <button
            key={line.id}
            ref={(node) => {
              if (node) lineRefs.current.set(line.id, node);
              else lineRefs.current.delete(line.id);
            }}
            type="button"
            className={`lyric-line-btn ${
              isActive ? 'active' : isPast ? 'past' : 'inactive'
            }`}
            onClick={() => {
              setUserScrolling(false);
              seekTo(line.start + 0.05);
              if (!isPlaying) togglePlayPause();
            }}
          >
            {line.words.map((word, wIdx) => {
              let wordState: 'sung' | 'singing' | 'upcoming' = 'upcoming';
              if (isPast || currentTime >= word.end) {
                wordState = 'sung';
              } else if (isActive && currentTime >= word.start) {
                wordState = 'singing';
              } else if (!isActive) {
                wordState = 'sung';
              }
              return (
                <span key={`${line.id}-w-${wIdx}`} className={`lyric-word ${wordState}`}>
                  {word.text}
                </span>
              );
            })}
          </button>
        );
      })}
    </div>
  );
};
