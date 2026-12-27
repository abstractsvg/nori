export const NORI_SPRINGS = {
  player: {
    type: 'spring' as const,
    stiffness: 310,
    damping: 33,
    mass: 0.9,
  },
  artwork: {
    type: 'spring' as const,
    stiffness: 260,
    damping: 22,
    mass: 0.85,
  },
  sheet: {
    type: 'spring' as const,
    stiffness: 360,
    damping: 36,
    mass: 0.85,
  },
  push: {
    type: 'spring' as const,
    stiffness: 390,
    damping: 38,
    mass: 0.85,
  },
  tab: {
    type: 'spring' as const,
    stiffness: 460,
    damping: 34,
    mass: 0.7,
  },
  tap: {
    type: 'spring' as const,
    stiffness: 520,
    damping: 28,
    mass: 0.55,
  },
  snappy: {
    type: 'spring' as const,
    stiffness: 440,
    damping: 30,
  },
} as const;

export const NORI_TOKENS = {
  accent: {
    dark: '#FA2D48',
    light: '#FA233B',
  },
  radii: {
    artThumb: 8,
    artCard: 10,
    editorial: 14,
    nowPlayingArt: 14,
    miniPlayer: 26,
    tabBar: 30,
    sheet: 28,
  },
  layout: {
    horizontalPadding: 20,
    miniPlayerHeight: 56,
    tabBarHeight: 58,
  },
} as const;

export const DEVICE_FRAMES = {
  pro: { label: 'iPhone 16 Pro', width: 402, height: 874 },
  proMax: { label: 'iPhone 16 Pro Max', width: 430, height: 912 },
  se: { label: 'iPhone SE', width: 375, height: 740 },
  full: { label: 'Full Screen', width: 0, height: 0 },
} as const;

export type DeviceFrameKey = keyof typeof DEVICE_FRAMES;
