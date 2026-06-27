# Implementation Plan - Spin & Celebrate 🎉

A modern, highly interactive, and premium "Lucky Spin Wheel" web application.

## User Review Required

We need to align on the following technical configurations:
- **Tailwind CSS Version**: We propose **Tailwind CSS v4** (using the new `@tailwindcss/vite` plugin) as it offers outstanding performance, modern CSS-only configuration, and native Vite integration. If you prefer Tailwind CSS v3, please let us know.
- **Sound Effects**: We will use the browser's native **Web Audio API** to synthesize high-quality, premium arcade-like sounds for the wheel tick (as it rotates past the needle) and the final winner celebration. This avoids external asset loading issues.

## Open Questions

> [!IMPORTANT]
> Please review the following design and functional choices:
> 1. **Default Participant Names**: We will prepopulate the wheel with a fun default list of names (e.g., "Alice", "Bob", "Charlie", "David", "Eve", "Frank") so the application is instantly interactive when loaded. Let us know if you want a different set or an empty wheel.
> 2. **Winner Elimination Option**: Would you like an option to automatically or manually remove a winner from the list after they win, so they cannot win again? We can add a toggle for "Remove winner from wheel".

---

## Proposed Changes

### Project Initialization

We will initialize a new React + TypeScript + Vite project in the current directory (`C:\Users\karth\.gemini\antigravity\scratch\spin-and-celebrate`).

#### [NEW] [package.json](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/package.json)
Initialize dependencies:
- `framer-motion` for animations.
- `canvas-confetti` (with `@types/canvas-confetti`) or custom Canvas confetti for celebration explosions.
- `lucide-react` for modern, clean icons.
- Tailwind CSS v4 and its Vite plugin.

#### [NEW] [vite.config.ts](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/vite.config.ts)
Configure Vite to support TypeScript, React, and Tailwind CSS.

---

### Component Architecture

We will organize the code into modular React components under `src/components/`:

#### [NEW] [SpinWheel.tsx](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/components/SpinWheel.tsx)
- Render the wheel using HTML5 Canvas for ultra-smooth 60 FPS rotation and pixel-perfect rendering of arcs, text, and gradients.
- Support dynamic color palettes (vibrant gradients, purple, blue, pink, orange) based on the number of segments.
- Implement realistic physics: starting acceleration, constant velocity, and smooth easing (deceleration) over exactly 6 seconds.
- Play a synthesized "tick" sound when a new segment passes the needle.

#### [NEW] [ParticipantManager.tsx](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/components/ParticipantManager.tsx)
- Input field to add individual names or comma-separated names.
- List view of participants with edit and delete capabilities.
- Count of total participants.
- Button to clear all names.

#### [NEW] [WinnerAnnouncer.tsx](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/components/WinnerAnnouncer.tsx)
- Glassmorphic modal popup announcing the winner with premium entry animations.
- Trigger custom particle animations (fireworks, balloons, sparkles) and success sound.

#### [NEW] [HistoryPanel.tsx](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/components/HistoryPanel.tsx)
- A sidebar or sliding panel showing list of past winners with timestamps.
- Ability to clear history.

#### [NEW] [CelebrationEffects.tsx](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/components/CelebrationEffects.tsx)
- Custom overlay utilizing lightweight Canvas/DOM particles to render floating balloons, rising sparkles, and fireworks explosions.

#### [MODIFY] [App.tsx](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/App.tsx)
- Main layout container (responsive sidebar layout for desktop, stacked for mobile).
- State coordination: active participants, current winner, spin state (`idle`, `spinning`, `announced`), theme (`dark` / `light`), sound options, history log.
- Glassmorphism background design using modern CSS backdrops, grids, and glowing blobs.

#### [MODIFY] [index.css](file:///C:/Users/karth/.gemini/antigravity/scratch/spin-and-celebrate/src/index.css)
- Tailwind CSS v4 entrypoint.
- Custom premium variables, dark mode styling utilities, and keyframe animations.

---

## Verification Plan

### Automated Tests
- Build verification: `npm run build` or `npx tsc` to verify TypeScript compile and build success.
- Linter checks: `npm run lint` if configured.

### Manual Verification
- **Spin Physics**: Verify the wheel runs for exactly 6 seconds and decelerates naturally using a cubic-bezier-like easing curve.
- **Randomness**: Run 20 spins with a small group of names and verify distribution.
- **Sound**: Confirm the ticking sound plays during spin and celebration sound triggers on winner announcement.
- **Name Inputs**: Verify adding individual names, comma-separated bulk names, editing, and deleting works seamlessly.
- **Responsiveness**: Verify look and feel on simulated Mobile (iPhone SE/Pro), Tablet (iPad), and Desktop viewports.
- **Theme toggle**: Verify complete transition of UI from premium dark mode (purple/indigo theme) to elegant light mode.
