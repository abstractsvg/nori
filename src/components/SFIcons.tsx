import React from 'react';
import { motion } from 'framer-motion';

interface IconProps {
  size?: number;
  filled?: boolean;
  className?: string;
  color?: string;
}

export const NoriMark: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = 'currentColor',
}) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <path
      d="M9 26.5V12.5C9 10.6 10.6 9 12.6 9C15.1 9 17.1 11.2 18.8 14.8L22.2 21.8C23.1 23.6 24.1 24.2 25 24.2C26 24.2 27 23.4 27 22V10"
      stroke={color}
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HomeIcon: React.FC<IconProps> = ({ size = 22, filled }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {filled ? (
      <path
        d="M11.35 3.24a1 1 0 0 1 1.3 0l8 7.1a1 1 0 0 1 .35.76V19a2 2 0 0 1-2 2h-4.5a1 1 0 0 1-1-1v-4.75a1.5 1.5 0 0 0-3 0V20a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2v-7.9a1 1 0 0 1 .35-.76l8-7.1Z"
        fill="currentColor"
      />
    ) : (
      <path
        d="M3.75 10.75 12 3.5l8.25 7.25v8a1.75 1.75 0 0 1-1.75 1.75h-4.25v-5a2.25 2.25 0 0 0-4.5 0v5H5.5a1.75 1.75 0 0 1-1.75-1.75v-8Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

export const NewGridIcon: React.FC<IconProps> = ({ size = 22, filled }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect
      x="3.5"
      y="3.5"
      width="7.2"
      height="7.2"
      rx="2"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0' : '1.9'}
    />
    <rect
      x="13.3"
      y="3.5"
      width="7.2"
      height="7.2"
      rx="2"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0' : '1.9'}
    />
    <rect
      x="3.5"
      y="13.3"
      width="7.2"
      height="7.2"
      rx="2"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0' : '1.9'}
    />
    <rect
      x="13.3"
      y="13.3"
      width="7.2"
      height="7.2"
      rx="2"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0' : '1.9'}
    />
  </svg>
);

export const RadioIcon: React.FC<IconProps> = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    <path
      d="M8.3 8.3a5.25 5.25 0 0 0 0 7.4M15.7 8.3a5.25 5.25 0 0 1 0 7.4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M5.2 5.2a9.6 9.6 0 0 0 0 13.6M18.8 5.2a9.6 9.6 0 0 1 0 13.6"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

export const LibraryIcon: React.FC<IconProps> = ({ size = 22, filled }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect
      x="4"
      y="7.5"
      width="16"
      height="13"
      rx="2.6"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0' : '1.9'}
    />
    <path
      d="M6.8 4.8h10.4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    {filled && (
      <path
        d="M10.5 16.3v-4.6l5-1.1v4.4"
        stroke="var(--bg-primary)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2.1" />
    <path d="M16 16l4.4 4.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M7.2 4.65c0-1.18 1.28-1.9 2.3-1.3l11.2 6.65a1.5 1.5 0 0 1 0 2.58L9.5 19.23c-1.02.6-2.3-.12-2.3-1.3V4.65Z"
      fill="currentColor"
    />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="5.6" y="4" width="4.8" height="16" rx="1.6" fill="currentColor" />
    <rect x="13.6" y="4" width="4.8" height="16" rx="1.6" fill="currentColor" />
  </svg>
);

export const MorphPlayPauseIcon: React.FC<{ isPlaying: boolean; size?: number }> = ({
  isPlaying,
  size = 34,
}) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    key={isPlaying ? 'pause' : 'play'}
    initial={{ scale: 0.72, opacity: 0.45 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: 'spring', stiffness: 520, damping: 26 }}
  >
    {isPlaying ? (
      <>
        <rect x="5.4" y="3.8" width="4.8" height="16.4" rx="1.7" fill="currentColor" />
        <rect x="13.8" y="3.8" width="4.8" height="16.4" rx="1.7" fill="currentColor" />
      </>
    ) : (
      <path
        d="M7.2 4.55c0-1.2 1.3-1.94 2.33-1.32l11.25 6.75a1.52 1.52 0 0 1 0 2.62L9.53 19.35c-1.03.62-2.33-.12-2.33-1.32V4.55Z"
        fill="currentColor"
      />
    )}
  </motion.svg>
);

export const NextIcon: React.FC<IconProps> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3.5 6.3c0-.94 1.03-1.52 1.84-1.03l7.35 4.42V6.3c0-.94 1.03-1.52 1.84-1.03l7.87 4.73a1.2 1.2 0 0 1 0 2.06l-7.87 4.73c-.81.49-1.84-.09-1.84-1.03v-3.4l-7.35 4.43c-.81.49-1.84-.09-1.84-1.03V6.3Z"
      fill="currentColor"
    />
  </svg>
);

export const PrevIcon: React.FC<IconProps> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M20.5 6.3c0-.94-1.03-1.52-1.84-1.03l-7.35 4.42V6.3c0-.94-1.03-1.52-1.84-1.03L1.6 10a1.2 1.2 0 0 0 0 2.06l7.87 4.73c.81.49 1.84-.09 1.84-1.03v-3.4l7.35 4.43c.81.49 1.84-.09 1.84-1.03V6.3Z"
      fill="currentColor"
    />
  </svg>
);

export const ShuffleIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M16.5 4.5 20 8l-3.5 3.5M16.5 13.5 20 17l-3.5 3.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 8h3.4c2 0 3.2 1.2 4.6 4.2 1.4 3 2.6 4.8 4.8 4.8H20M4 17h3.4c1.3 0 2.3-.5 3.1-1.6M13.5 9.6c.9-1.1 1.9-1.6 3.3-1.6H20"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const RepeatIcon: React.FC<IconProps & { one?: boolean }> = ({ size = 18, one }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M16.5 3.8 20 7.2l-3.5 3.4M7.5 20.2 4 16.8l3.5-3.4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20 7.2H8.5A4.5 4.5 0 0 0 4 11.7v.5M4 16.8h11.5a4.5 4.5 0 0 0 4.5-4.5v-.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {one && (
      <text
        x="12"
        y="14.6"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="800"
        fill="currentColor"
      >
        1
      </text>
    )}
  </svg>
);

export const InfinityIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M18.2 8.2a3.8 3.8 0 1 1 0 7.6c-2.6 0-4.6-3.8-6.2-3.8s-3.6 3.8-6.2 3.8a3.8 3.8 0 1 1 0-7.6c2.6 0 4.6 3.8 6.2 3.8s3.6-3.8 6.2-3.8Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const StarIcon: React.FC<IconProps> = ({ size = 18, filled }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="m12 3.3 2.55 5.17 5.7.83-4.12 4.02.97 5.68L12 16.32 6.9 19l.97-5.68-4.12-4.02 5.7-.83L12 3.3Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
  </svg>
);

export const LyricsQuoteIcon: React.FC<IconProps> = ({ size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M5 4.8h14a2.2 2.2 0 0 1 2.2 2.2v9.4a2.2 2.2 0 0 1-2.2 2.2h-5.8L9 21.4v-2.8H5a2.2 2.2 0 0 1-2.2-2.2V7A2.2 2.2 0 0 1 5 4.8Z"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinejoin="round"
    />
    <path
      d="M8.7 12.2c0-1.4.8-2.4 2-2.8M13.6 12.2c0-1.4.8-2.4 2-2.8"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="9.2" cy="12.5" r="1.1" fill="currentColor" />
    <circle cx="14.1" cy="12.5" r="1.1" fill="currentColor" />
  </svg>
);

export const QueueListIcon: React.FC<IconProps> = ({ size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4.5 7h15M4.5 12h15M4.5 17h10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="18.5" cy="17" r="1.5" fill="currentColor" />
  </svg>
);

export const AirPlayIcon: React.FC<IconProps> = ({ size = 21 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M5.5 16.5a8.5 8.5 0 1 1 13 0"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
    <path
      d="M8.5 13.7a4.8 4.8 0 1 1 7 0"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
    <path d="M12 13.6 16.2 19.8H7.8L12 13.6Z" fill="currentColor" />
  </svg>
);

export const VolumeLowIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M6.5 9.5H3.8a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h2.7l4.6 3.7a.8.8 0 0 0 1.3-.62V6.42a.8.8 0 0 0-1.3-.62L6.5 9.5Z"
      fill="currentColor"
    />
    <path
      d="M15.4 9.5a3.6 3.6 0 0 1 0 5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const VolumeHighIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M5.8 9.5H3.3a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h2.5l4.5 3.7a.8.8 0 0 0 1.3-.62V6.42a.8.8 0 0 0-1.3-.62L5.8 9.5Z"
      fill="currentColor"
    />
    <path
      d="M14.7 9.4a3.8 3.8 0 0 1 0 5.2M17.8 6.8a7.4 7.4 0 0 1 0 10.4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const EllipsisIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="5.5" cy="12" r="1.8" fill="currentColor" />
    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    <circle cx="18.5" cy="12" r="1.8" fill="currentColor" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M15 5.5 8.5 12 15 18.5"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M9 5.5 15.5 12 9 18.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 5v14M5 12h14"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="m5.5 12.5 4.2 4.2 8.8-9.4"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 4.5v10.2m0 0-3.8-3.8m3.8 3.8 3.8-3.8M5 18.5h14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LosslessWaveIcon: React.FC<IconProps> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3 12h2.2l2.1-6.5 3.4 13 3.1-10.2 2.4 6.2 1.8-2.5H21"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4.5 7h15M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2M7 7l.8 11.5A2 2 0 0 0 9.8 20.4h4.4a2 2 0 0 0 2-1.9L17 7"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MusicNoteIcon: React.FC<IconProps> = ({ size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M9 17.5V6.6l10-2.1v10.9"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="6.8" cy="17.8" r="2.3" fill="currentColor" />
    <circle cx="16.8" cy="15.7" r="2.3" fill="currentColor" />
  </svg>
);

export const DiscIcon: React.FC<IconProps> = ({ size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.9" />
  </svg>
);

export const MicPersonIcon: React.FC<IconProps> = ({ size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="8.2" r="3.6" stroke="currentColor" strokeWidth="1.9" />
    <path
      d="M5.2 19.2c.8-3.2 3.4-5.1 6.8-5.1s6 1.9 6.8 5.1"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

export const UploadIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 15.5V5.3m0 0L8.2 9.1M12 5.3l3.8 3.8M5 18.5h14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M4.5 7h15M4.5 12h15M4.5 17h15"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <circle cx="9" cy="7" r="2" fill="currentColor" />
    <circle cx="15" cy="12" r="2" fill="currentColor" />
    <circle cx="10.5" cy="17" r="2" fill="currentColor" />
  </svg>
);
