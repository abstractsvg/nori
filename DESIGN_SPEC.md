# nori — Apple Music iOS 26 / Liquid Glass Design Specification

## Reference Architecture
Built against Apple's official iOS UI Kit (Apple Design Resources / Figma Community) and Apple Music's iOS 26/27 Liquid Glass interface system, rebranded independently as lowercase **nori**.

## Core Visual Principles
1. **Layer Separation (WWDC25 Liquid Glass Rule 1)**
   - Content (album covers, tracklists, lyrics, editorial photography) sits cleanly on semantic opaque/gradient surfaces.
   - Liquid Glass is reserved strictly for floating navigation & overlay layers: the floating bottom tab bar capsule, the separated circular Search glass button, the floating Mini-Player capsule, collapsing translucent headers, context menus, and modal sheets.
2. **No Glass on Glass (WWDC25 Liquid Glass Rule 2)**
   - Controls inside glass capsules (play/pause, next, tab glyphs) use crisp solid/vibrant iconography rather than nested glass panels.
3. **Typography (SF Pro Scale)**
   - Large Title: `34px`, Bold (`700`), `-0.026em` tracking, `1.12` line-height.
   - Section Heading: `22px`, Bold (`700`), `-0.018em` tracking.
   - Card Title / Row Primary: `16px`, Semibold (`600`), `-0.01em` tracking.
   - Body / Row Secondary: `14px`, Regular (`400`), secondary label opacity.
   - Caption / Kicker: `11px`, Semibold (`600`), uppercase `+0.04em` tracking.
   - Timestamps: `font-variant-numeric: tabular-nums`.
4. **Semantic Palette**
   - Brand Accent: `#FA2D48` (Dark) / `#FA233B` (Light) — Apple Music signature vibrant coral-red.
   - Dark Canvas: Pure OLED `#000000`, Elevated `#1C1C1E`, Grouped `#141416`.
   - Light Canvas: Pure `#FFFFFF`, Elevated `#F5F5F7`, Grouped `#F2F2F7`.
5. **Corner Radii & Layout**
   - Horizontal Margin: `20px`.
   - Album Artwork Grid: `10px` radius.
   - Featured Editorial Card: `14px` radius.
   - Now Playing Large Artwork: `14px` radius (playing) / `12px` radius (paused scale `0.85`).
   - Floating Mini-Player Pill: `26px` radius (`56px` height; compacts smoothly on scroll).
   - Floating Tab Bar Capsule: `30px` radius (`58px` height) paired with a `58px` circular Search glass button.
6. **Spring Motion Presets**
   - Player Expansion / Collapse: `stiffness: 310, damping: 32, mass: 0.9`
   - Artwork Play/Pause Scale: `stiffness: 280, damping: 24, mass: 0.85`
   - Tactile Tap Compression: `scale: 0.95` (cards) / `scale: 0.86` (icon buttons)
   - Push / Pop Screen Transition: `stiffness: 380, damping: 36, mass: 0.85`
