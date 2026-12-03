---
title: "Maulana Ahmad Bukhori — Clean Product Showcase + Bento Design System"
category: "Personal Portfolio & Engineering Case Study Showcase"
stack: ["Astro 5", "TypeScript", "Vanilla CSS", "Three.js"]
source_inspo: ["Apple", "Framer", "Linear", "Vercel", "Stripe"]
---

<!-- impeccable:design-system -->
# Design System: MAULANA.DEV (Clean Product Showcase + Bento)

## 1. Visual Philosophy & Aesthetic Direction
**Clean Product Showcase + Bento Grid** presents Maulana Ahmad Bukhori's production engineering systems with clarity and restraint:
- **Clarity Over Ornamentation**: Crisp `1px solid var(--line)` hairlines, rounded Bento geometry (`20px` outer cards, `16px` panels, `12px` controls, `9999px` navigation pill), layered tonal elevation (`--paper` -> `--paper-2` -> `--surface-3`), and a plain `--paper` canvas with only one soft blue glow behind the hero (`.bg-opening-stage`).
- **Authentic UI Replicas**: All 5 interactive desktop and mobile product replicas (`CUCI.IN`, `BawangHub`, `Lapangku`, `Portal Lab IVSS`, `AIAAS`) live inside flat brand-coloured studio stages (`replicas.css`), keeping each product's real light/dark UI faithful regardless of the portfolio theme.
- **One Authored 3D Moment**: The hero features a Three.js interactive 3D lanyard with a static DOM fallback for reduced motion and `0%` idle CPU when scrolled out of view. No floating scroll-along lanyard, no cursor grid canvas, and no stacked background patterns.

---

## 2. Dual-Mode Theme System (`data-palette`)

Themes switch immediately on click via the Header switch (using View Transitions when supported) and persist across reloads via `localStorage('porto_palette')`. Root `color-scheme` stays synchronized via `:root:has(body[data-palette='obsidian']) { color-scheme: dark; }`.

| Palette ID | Label | `--paper` (Canvas) | `--paper-2` (Surface) | `--surface-3` (Recessed) | `--ink` (Primary) | `--muted` (Secondary) | `--accent` (Action) | `--line` (Hairline) | `--bg-glow-1` (Hero Glow) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `daylight` | **Daylight** | `#f5f5f7` | `#ffffff` | `#e8e8ed` | `#1d1d1f` | `#59595e` | `#0066cc` | `rgba(0, 0, 0, 0.08)` | `rgba(0, 102, 204, 0.14)` |
| `obsidian` | **Obsidian** | `#09090b` | `#141417` | `#1f1f25` | `#f5f5f7` | `#a1a1aa` | `#0a84ff` | `rgba(255, 255, 255, 0.10)` | `rgba(10, 132, 255, 0.22)` |

---

## 3. Typography & Type Scale

- **Display Font (`--font-display`)**: `'Manrope', -apple-system, BlinkMacSystemFont, sans-serif` (weights `600`, `700`, `800`).
- **Body Font (`--font-sans`)**: `'IBM Plex Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (`15px`, `line-height: 1.65`, `text-wrap: pretty` on paragraphs).
- **Monospace Font (`--font-mono`)**: `'JetBrains Mono', ui-monospace, monospace` (strictly for code/tech tags, dates, IDs, and metadata labels).

### Type Hierarchy Rules
- Display headings use tight negative tracking (`-0.025em` to `-0.03em`), natural sentence casing, and solid colours (`--ink` and `--accent`)—never gradient text (`background-clip: text`).
- No decorative numbered section kickers (`01 // STACK`) or uppercase tracked eyebrows above titles.

---

## 4. Layout Grid, Spacing & Elevation

- **Max Container Width (`.shell`)**: `1200px` centered with `24px` horizontal padding (`20px` tablet, `16px` mobile).
- **Floating Frosted Header (`#site-header`)**: Pill-shaped sticky navbar backed by `--glass` (`backdrop-filter: blur(18px) saturate(180%)`) and `1px solid var(--line)`, with clean section links and a dual-mode theme switch (no scroll-progress line).
- **Sections**:
  - **Hero (`.hero-grid`)**: Identity panel with static role title, CTAs, interactive Role & Proof Dock (clean tabs without decorative corner frames), paired with the Hero 3D Lanyard.
  - **About & Skills (`.about-grid`, `.si-skill-grid`)**: Editorial split + a single interactive Tech Stack & Keahlian list (clicking any chip highlights matching projects).
  - **Projects (`.projects-grid`)**: Filterable showcase (`Semua`, `Web`, `Mobile`, `AI Integration`) with flat brand-coloured product posters that open the full case study modal (`Modal.astro`).
  - **Experience & Education (`.exp-grid`, `.edu-credentials-grid`)**: Timeline of engineering work + education & certifications panel.
  - **Contact (`.contact-box`)**: Direct channels (Email, LinkedIn, GitHub), CV download, and `mailto:` contact form.

---

## 5. Anti-Slop Floor Rules & Engineering Guardrails

1. **No AI-Slop Decorations**: No gradient text, no neon multi-stop gradients on cards, no pulsing dots, no text-scramble (`decrypt`) gimmicks, no click sparks, no cursor spotlight/magnet gimmicks, no repeating-gradient stripes, and no layered multi-backdrop textures (dot matrices, crosshairs, contour arcs, rails, or film grain).
2. **Always-Visible Content**: Scroll reveals only apply subtle vertical motion (`transform`) and never hide content at `opacity: 0`. Pages remain 100% readable without JavaScript and under `prefers-reduced-motion: reduce`.
3. **Single Source of Truth (No Redundancy)**: `Open to Work` status lives once in the Hero (and on the back of the lanyard); Tech Stack appears once (no duplicate marquee); Contact channels are not repeated as icon buttons.
4. **Flat Controls Inside Cards**: Buttons inside Bento cards use crisp `1px` borders and solid backgrounds without card-like drop shadows.
5. **Contrast & Accessibility**: Minimum WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` large text) across both Daylight and Obsidian; visible `2px solid var(--accent)` `:focus-visible` outlines; `overflow-x: clip` on root.
6. **Motion Restraint**: Animate `transform` and `opacity` only; no `transition: all`.

---

## 6. Architecture Overview (`src/`)

- `src/styles/variables.css`: `@property` color registrations, `daylight` and `obsidian` tokens, typography and geometry variables.
- `src/styles/base.css`: Global resets, `text-wrap: pretty`, `:focus-visible`, View Transitions theme cross-dissolve, reduced-motion guard.
- `src/styles/backgrounds.css`: Single `.bg-opening-stage` hero glow with `forced-colors` and `print` fallbacks.
- `src/styles/components.css`: Bento shell, sticky header, Hero, About/Skills, Projects, Experience/Education, Contact, and Modal styles.
- `src/styles/replicas.css`: Isolated flat-stage CSS for all 5 interactive UI replicas.
- `src/scripts/portfolio.ts`, `src/scripts/motion.ts`, `src/scripts/live-demo.ts`, `src/scripts/three-lanyard.ts`: Client interaction runtime (modal, theme switch, role tabs, skill bridge, project filters, CUCI.IN screen switcher, hero 3D lanyard).
