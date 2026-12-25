# SCOT — Design System Master Specification

> Single source of truth for SCOT's warm obsidian & brushed champagne-gold design system,
> inspired by luxury athletic performance intelligence interfaces (style & UX only).

## 1. Color Palette

| Role | CSS Token | Dark (Default) | Light (`.theme-light`) |
| --- | --- | --- | --- |
| Void canvas | `--surface-void` | `#060605` | `#EFECE5` |
| Page background | `--surface-bg` | `#0B0A08` | `#F7F4EE` |
| Card surface | `--surface-card` | `#12110E` | `#FFFFFF` |
| Elevated well / input / tooltip | `--surface-elevated` | `#1A1813` | `#F2EFE8` |
| Hairline border | `--border-subtle` | `rgba(217, 178, 102, 0.14)` | `rgba(120, 90, 35, 0.16)` |
| Strong / featured border | `--border-gold` | `rgba(229, 184, 92, 0.52)` | `rgba(154, 107, 22, 0.45)` |
| Primary gold solid | `--gold` | `#D9A84E` | `#9A6B16` |
| Champagne gold highlight | `--gold-bright` | `#E8C16E` | `#7C530E` |
| Gold text on dark/light | `--gold-text` | `#E8C16E` (≥ 9.5:1) | `#8A5B0E` (≥ 5.4:1) |
| Gold muted kicker | `--gold-muted` | `#C9A45C` | `#9A6B16` |
| Primary text | `--text-primary` | `#F7F4EC` | `#14120F` |
| Secondary text | `--text-secondary` | `#BEB6A6` (≥ 8.2:1) | `#453F35` |
| Muted meta text | `--text-muted` | `#918979` (≥ 4.9:1) | `#655D50` (≥ 6.1:1) |
| Positive / Verified / Up | `--status-success` | `#5CD685` | `#15803D` |
| Warning / Pending | `--status-warn` | `#E8B85A` | `#A16207` |
| Negative / Risk / Down | `--status-danger` | `#E57368` | `#B91C1C` |

## 2. Typography

- Display headings: `'Space Grotesk', 'IBM Plex Sans Arabic', sans-serif` — sentence case, `-0.025em` tracking.
- Body & UI: `'Inter', 'IBM Plex Sans Arabic', sans-serif`.
- Numeric data / KPIs / ranks / timestamps / prices: `font-variant-numeric: tabular-nums`.

## 3. Shape & Elevation

- Cards: `16px` (`--radius-card`)
- Inner wells / charts / video frames: `12px` (`--radius-well`)
- Compact controls / inputs / toolbar buttons: `10px` (`--radius-control`)
- Primary & secondary CTAs, eyebrows, status badges, segmented tabs: `999px` (`--radius-pill`)
- Featured glow: `0 0 32px -8px rgba(217, 168, 78, 0.28)`
- Surface lift: `0 18px 42px -18px rgba(0, 0, 0, 0.72)`

## 4. Motion Tokens (Animate UI — Subtle Level)

- Provider: `<AnimateUIProvider tempo={1}>` + `<ReducedMotionConfig>`
- Press: `scale.press` (`0.97`) on `spring.press` (`scale.choice` `0.985` for clickable cards/rows). No hover scale on buttons.
- Gliding highlights (nav, tabs, filters): `spring.selection` / `spring.highlight`.
- Popovers/menus: `transition.menu` from trigger-anchored `transform-origin`.
- Modals: `spring.dialog` tip-in, `transition.dismiss` exit, `transition.overlay` backdrop.
- Swaps: `blur.icon` (2px) on `transition.swap`; tab panels `blur.panel` (5px) + `shift.tabs`.
- Reduced motion: fades/blurs kept, transforms/counters/loops disabled or static.
- Hover: gated to `@media (hover: hover) and (pointer: fine)`.
- Transitions: always name properties (never `transition: all`).

## 5. Accessibility & Anti-Patterns

- Minimum body contrast 4.5:1 in both dark & light themes.
- Focus rings visible immediately (`2px solid var(--gold-bright)`, `outline-offset: 3px`).
- Never rely on color alone for trends/status (pair arrows/icons/text labels).
- No emojis as structural icons (use uniform `1.5px`-stroke vector SVG icons).
- Never use harsh neon `#FFE100` yellow or chamfered `clip-path: polygon(...)` buttons.
- Always label sample/demo telemetry honestly.
