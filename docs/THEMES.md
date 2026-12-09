# Themes Catalog & Design Review

> **One component library. Eight distinct personalities.** Same powerful components, completely different vibes.

`@yourorg/ui` ships **8 themes** out of the box — the **Default** system theme plus **7 built-in expressive themes** — all driven by a single `<ThemeProvider theme={…}>` prop. Every theme supports both **light** and **dark** colour schemes, density scaling (`0.9×` / `1×` / `1.1×`), custom font overrides (`withFont`), RTL (`dir="rtl"`), and passes automated WCAG AA contrast checks across all 63 components.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [All 8 Themes at a Glance](#2-all-8-themes-at-a-glance)
3. [Theme-by-Theme Catalog & Review](#3-theme-by-theme-catalog--review)
   - [3.1 Default (`undefined` / `createTheme()`)](#31-default-undefined--createtheme)
   - [3.2 Editorial (`editorialTheme`)](#32-editorial-editorialtheme)
   - [3.3 Terminal (`terminalTheme`)](#33-terminal-terminaltheme)
   - [3.4 Anime (`animeTheme`)](#34-anime-animetheme)
   - [3.5 Pixel (`pixelTheme`)](#35-pixel-pixeltheme)
   - [3.6 Brutalist (`brutalistTheme`)](#36-brutalist-brutalisttheme)
   - [3.7 Sketch (`sketchTheme`)](#37-sketch-sketchtheme)
   - [3.8 Neon (`neonTheme`)](#38-neon-neontheme)
4. [Deep Dive: Anime Theme Character Motifs & Cursor / Pointer Review](#4-deep-dive-anime-theme-character-motifs--cursor--pointer-review)
   - [4.1 Should `animeTheme` Include an Anime Character?](#41-should-animetheme-include-an-anime-character)
   - [4.2 Do `cursor` and `pointer` Need Adjustment?](#42-do-cursor-and-pointer-need-adjustment)
   - [4.3 Recommended Implementation Blueprint (Anime SVG Cursors)](#43-recommended-implementation-blueprint-anime-svg-cursors)
   - [4.4 Optional Character-Archetype Palette Variants](#44-optional-character-archetype-palette-variants)
5. [Expressive Style Token Reference](#5-expressive-style-token-reference)
6. [Cross-Theme Audit Findings & Next Steps](#6-cross-theme-audit-findings--next-steps)
7. [Changelog: Personality Alignment](#7-changelog-personality-alignment)

---

## 1. Architecture Overview

| Layer | Source | Role |
| --- | --- | --- |
| Token baseline | `packages/tokens/src/tokens.json` | Generates OKLCH 50–950 scales and semantic light/dark `--ui-color-*` variables. Fails build if any checked pair misses WCAG contrast. |
| Theme factory | `packages/ui/src/theme/createTheme.ts` | `createTheme()`, `withFont()`, and `withScaling()`. Pure objects (`/* @__PURE__ */`) so unused presets tree-shake to `0 B` in JS bundles. |
| Preset definitions | `packages/ui/src/theme/themes.ts` | Defines `editorialTheme`, `terminalTheme`, `animeTheme`, `pixelTheme`, `brutalistTheme`, `sketchTheme`, and `neonTheme`. |
| Runtime provider | `packages/ui/src/theme/ThemeProvider.tsx` | Applies `data-theme`, `data-ui-style`, `data-ui-scaling`, inline CSS variables, and renders an internal `<div data-ui-portal-root="">` so portaled overlays (`Dialog`, `Popover`, `DropdownMenu`, `Tooltip`, `CommandPalette`) inherit theme variables. |
| Expressive recipe | `packages/ui/src/styles/expressive.css` | Shared `[data-ui-style]` rules reading `--ui-style-*`, `--ui-color-style-ink`, and `--ui-color-style-shadow`. |
| Theme-only effects | `packages/ui/src/styles/themes.css` | Bespoke flourishes per preset (Anime button sparkles, Pixel notched `--_ring` shadows, Sketch tilted cards, Neon hover tube glow, Editorial double top-rule, Terminal `> ` prompt card titles and phosphor button glow). Ships in `expressive.css` and `styles.css`, not in `core.css`. |

### CSS Bundles

| Bundle | Size (minified / gzip) | Budget | When to import |
| --- | --- | --- | --- |
| `@yourorg/ui/styles.css` | `16.8 KB` gzip | `18.0 KB` | Full bundle: tokens, all 63 components, and all 8 themes. |
| `@yourorg/ui/core.css` | `15.4 KB` gzip | `16.0 KB` | Core components + Default / plain `createTheme()` palettes. |
| `@yourorg/ui/expressive.css` | ~`1.8 KB` gzip | — | Add on top of `core.css` to enable expressive `[data-ui-style]` themes on demand (shared recipe `expressive.css` + per-theme effects `themes.css`). |

---

## 2. All 8 Themes at a Glance

### Personalities

Each theme is a character with its own voice. The Storybook [Themes gallery](https://chenho1998.github.io/ui-library/?path=/story/getting-started-themes--gallery) shows the persona and traits on every card.

| Theme | Persona | Traits |
| --- | --- | --- |
| **Default** | The Professional | Calm · Reliable · Intelligent |
| **Editorial** | The Intellectual | Elegant · Witty · Thoughtful |
| **Terminal** | The Operator | Logical · Efficient · Technical |
| **Anime** | The Cheerful Companion | Cute · Expressive · Encouraging |
| **Pixel** | Game Master | Playful · Adventurous · Competitive |
| **Brutalist** | The Provocateur | Bold · Blunt · Fearless |
| **Sketch** | The Thoughtful Teacher | Curious · Warm · Creative |
| **Neon** | The Cyberpunk Maverick | Mysterious · Cool · Futuristic |

All button labels keep the case they are written in: no built-in theme forces uppercase.

### Tokens & Signatures

| # | Theme | Export | `data-ui-style` | Direction / Aesthetic | Brand Seed → Resolved Accent (Light / Dark) | Display / Body Fonts (Fontsource) | Radius (`md`) | Outline & Shadow Signature | Live Preview |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Default** | `undefined` | *(none)* | Clean modern SaaS | `#3366ff` → `#2c5df5` / `#2c5df5` | Inter / Inter (`@fontsource/inter`) | `8px` | `1px` hairlines, soft elevation shadows, dark Oklab raised surfaces | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:default;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:default;scheme:dark) |
| 2 | **Editorial** | `editorialTheme` | `editorial` | Literary broadsheet | `#b83b2a` → `#bd3f2e` / `#bd3f2e` | Lora / Lora (`@fontsource/lora`) | `4px` (squared buttons) | `1px` espresso ink, `4px double` card top-rule, `3px` warm offset shadow | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:editorial;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:editorial;scheme:dark) |
| 3 | **Terminal** | `terminalTheme` | `terminal` | CRT & LCD hardware console | `#0d7a49` → `#1f8452` / `#108550` | JetBrains Mono (`@fontsource/jetbrains-mono`) | `2px` | `1.5px` emerald ink, `8px` phosphor blur glow, `> ` prompt card titles, scanlines, LED bars | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:terminal;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:terminal;scheme:dark) |
| 4 | **Anime** | `animeTheme` | `anime` | Cel-shaded pop / magical girl | `#ff2e88` → `#cb0567` / `#cb0567` | Mochiy Pop One / M PLUS Rounded 1c (`@fontsource/mochiy-pop-one`, `@fontsource/m-plus-rounded-1c`) | `12px` | `2.5px` sakura-pink ink, `3px` soft-pink offset shadow, cel sheen, gold sparkles, screentone | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:anime;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:anime;scheme:dark) |
| 5 | **Pixel** | `pixelTheme` | `pixel` | 8-bit arcade game | `#3d5afe` → `#3b57fb` / `#3b57fb` | Silkscreen / Pixelify Sans (`@fontsource/silkscreen`, `@fontsource/pixelify-sans`) | `0` | `0px` border + `3px` 4-way notched pixel ring, `4px` hard shadow, dithered backdrop | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:pixel;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:pixel;scheme:dark) |
| 6 | **Brutalist** | `brutalistTheme` | `brutalist` | High-contrast neo-brutalist | `#ffd400` → `#ffd400` / `#ffd400` | Space Grotesk (`@fontsource/space-grotesk`) | `0` | `3px` black/white borders, `5px` hard block shadows (yellow in dark mode) | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:brutalist;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:brutalist;scheme:dark) |
| 7 | **Sketch** | `sketchTheme` | `sketch` | Hand-drawn notebook / chalkboard | `#2457c5` → `#3368d7` / `#3368d7` | Patrick Hand (`@fontsource/patrick-hand`) | Asymmetric hand-drawn | `2px` pencil/chalk ink, wobbly radii, 24 px graph-paper grid / green chalkboard, askew cards | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:sketch;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:sketch;scheme:dark) |
| 8 | **Neon** | `neonTheme` | `neon` | 80s synthwave / cyber grid | `#e335ff` → `#af02c7` / `#af02c7` | Orbitron / Exo 2 (`@fontsource/orbitron`, `@fontsource/exo-2`) | `10px` | `1.5px` purple/cyan ink, `10px` neon tube blur glow, 40×40 px background grid | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:neon;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:neon;scheme:dark) |

### Side-by-Side Gallery Preview (Light & Dark)

> The gallery snapshots are regenerated with `pnpm test:visual:update`; CI checks the `-linux` baselines.

#### Light Mode

![All 8 themes in light mode](../apps/storybook/visual/__snapshots__/themes-gallery-light-darwin.png)

#### Dark Mode

![All 8 themes in dark mode](../apps/storybook/visual/__snapshots__/themes-gallery-dark-darwin.png)

---

## 3. Theme-by-Theme Catalog & Review

### 3.1 Default (`undefined` / `createTheme()`)

**The Professional** — Calm · Reliable · Intelligent

![Default theme light and dark preview](assets/theme-strip-default.svg)

<details>
<summary>Full App Shell screenshot (Default · Light)</summary>

![Default App Shell preview](../apps/storybook/visual/__snapshots__/app-shell-default-darwin.png)

</details>

- **Usage**: `<ThemeProvider>…</ThemeProvider>`
- **Visual Identity**: Neutral, restrained SaaS baseline with high information density, soft elevation shadows in light mode, and progressive Oklab surface lightening (`+4%` raised, `+7%` overlay) plus `surface-highlight` edges in dark mode.
- **Best For**: Enterprise dashboards, B2B SaaS workflows, admin tools, and custom brand palettes built via `createTheme({ brand, neutral })`.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#ffffff` / `#ffffff` | `#090b10` / `#10131c` |
| `text-primary` / `accent` | `#282a2d` / `#2c5df5` | `#f1f5f9` / `#2c5df5` |
| Contrast: `text-primary` on `bg` | `14.39:1` (AAA) | `17.97:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `5.26:1` (AA) | `5.26:1` (AA) |
| Contrast: `border-input` on `surface` | `3.22:1` (AA UI) | `3.57:1` (AA UI) |

- **Review**:
  - **Strengths**: Very clean hierarchy; dark-mode Oklab surface elevation solves the common "invisible shadow on dark background" problem without manual overrides.
  - **Notes**: In light mode, `bg`, `surface`, `surface-raised`, and `surface-overlay` are all `#ffffff`, relying on `--ui-color-border` and `--ui-shadow-*` for separation. Storybook does not install `@fontsource/inter`, so previews render the platform UI font unless Inter is installed locally.

---

### 3.2 Editorial (`editorialTheme`)

**The Intellectual** — Elegant · Witty · Thoughtful

![Editorial theme light and dark preview](assets/theme-strip-editorial.svg)

- **Usage**: `<ThemeProvider theme={editorialTheme}>…</ThemeProvider>`
- **Visual Identity**: Warm newsprint broadsheet with terracotta ink, Lora serif typography for both display headings and body text, squared buttons on the `4px` `md` radius, subtle 80 px vertical column rules across the page, and classic `4px double` top borders on cards and dialogs.
- **Best For**: Publishing platforms, long-form reading apps, newsletters, knowledge bases, portfolios, and cultural brands.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#f6efe4` / `#fcf9f3` | `#16120f` / `#201a16` |
| `text-primary` / `accent` | `#241c16` / `#bd3f2e` | `#f5ede2` / `#bd3f2e` |
| `style-ink` / `style-shadow` | `#4a382b` / `rgb(74 56 43 / 16%)` | `#d8c3ad` / `rgb(0 0 0 / 50%)` |
| Contrast: `text-primary` on `bg` | `14.68:1` (AAA) | `16.05:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `5.37:1` (AA) | `5.37:1` (AA) |
| Contrast: `style-ink` on `bg` | `9.72:1` | `10.93:1` |

- **Review**:
  - **Strengths**: Explicitly themes `surface`, `surface-subtle`, `surface-muted`, and `surface-raised` in warm parchment tones rather than leaving `#ffffff` cards on cream paper — making it one of the most cohesive light-mode themes in the set.
  - **Notes**: `focus-ring` on `bg` in light mode is `3.38:1` (passes WCAG 1.4.11 `3:1`, though slightly softer than other themes against warm `#f6efe4` paper).

---

### 3.3 Terminal (`terminalTheme`)

**The Operator** — Logical · Efficient · Technical

![Terminal theme light and dark preview](assets/theme-strip-terminal.svg)

- **Usage**: `<ThemeProvider theme={terminalTheme}>…</ThemeProvider>`
- **Visual Identity**: Retro CRT phosphor (dark mode) and vintage green-tinted LCD console (light mode). Uses `JetBrains Mono` everywhere, tight `2px` corners, 4 px horizontal scanlines across the page, 8 px segmented LED progress bars, dashed links/dividers, a `> ` console prompt before every card title (in `accent-text`, hidden from assistive tech), and buttons with `0.05em` letter-spacing and a `14px` phosphor hover glow.
- **Best For**: Developer tools, observability consoles, CLI dashboards, CTF/security apps, and retro hardware interfaces.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#e6efe9` / `#f1f7f3` | `#050d09` / `#0a1710` |
| `text-primary` / `accent` | `#0c2418` / `#1f8452` | `#d7f9e6` / `#108550` |
| `style-ink` / `style-shadow` | `#145235` / `rgb(13 122 73 / 22%)` | `#2ee585` / `rgb(46 229 133 / 36%)` |
| Contrast: `text-primary` on `bg` | `13.96:1` (AAA) | `17.40:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `4.69:1` (AA) | `4.67:1` (AA) |
| Contrast: `style-ink` on `bg` | `7.82:1` | `11.86:1` |

- **Review**:
  - **Strengths**: Both light (reflective LCD) and dark (phosphor CRT) modes feel intentional rather than inverted copies.
  - **Notes**:
    1. `text-on-accent` (`#ffffff`) on `accent` (`#1f8452` / `#108550`) is `4.69:1` / `4.67:1` — passes AA (`4.5:1`), but has only ~`0.17` headroom; avoid lightening the emerald accent further without switching `text-on-accent` to dark ink.
    2. ✅ *Resolved:* the `> ` prompt prefix is now implemented on `.ui-card__title` (`content: '> ' / ''`, so screen readers skip it).
    3. ✅ *Resolved:* Storybook now installs and imports `@fontsource/jetbrains-mono` (400/600/700).

---

### 3.4 Anime (`animeTheme`)

**The Cheerful Companion** — Cute · Expressive · Encouraging

![Anime theme light and dark preview](assets/theme-strip-anime.svg)

<details>
<summary>Full App Shell screenshot (Anime · Light)</summary>

![Anime App Shell preview](../apps/storybook/visual/__snapshots__/app-shell-anime-darwin.png)

</details>

- **Usage**: `<ThemeProvider theme={animeTheme}>…</ThemeProvider>`
- **Visual Identity**: Energetic cel-shaded pop / magical-girl UI. Combines chunky `Mochiy Pop One` headings (with `2px 2px` accent drop-shadows) and rounded `M PLUS Rounded 1c` body copy, `2.5px` sakura-pink (`#e0337f`) or sakura-cream (`#ffd9ec`) ink outlines, `3px` offset shadows (soft pink `rgb(255 46 136 / 30%)` in light mode, hot pink `#cb0567` in dark), a glossy `10%–40%` horizontal cel-highlight band across solid buttons, squash-and-stretch button press (`translate(2px, 2px) scale(1.03, 0.94)`), manga screentone dot patterns on ghost button hovers and modal backdrops, candy-striped progress bars, wavy links, and animated 8-point gold sparkles (`--ui-color-anime-sparkle`) twinkling on button hover/focus.
- **Best For**: Consumer creator apps, VTuber / streaming tools, gaming communities, social profiles, fan clubs, and playful web experiences.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#fff7fb` / `#ffffff` | `#180d1d` / `#231428` |
| `text-primary` / `accent` | `#282a2d` / `#cb0567` | `#f1f5f9` / `#cb0567` |
| `style-ink` / `style-shadow` | `#e0337f` / `rgb(255 46 136 / 30%)` | `#ffd9ec` / `#cb0567` |
| `anime-sparkle` | `#ffb300` | `#ffe066` |
| Contrast: `text-primary` on `bg` | `13.67:1` (AAA) | `17.21:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `5.59:1` (AA) | `5.59:1` (AA) |
| Contrast: `style-ink` on `bg` | `4.03:1` (AA UI) | `14.71:1` |

- **Review**:
  - **Strengths**: High personality with rock-solid accessibility (`#ff2e88` seed automatically resolves to `#cb0567` at `brand.600` for `5.59:1` white-text contrast). The cel-shading band, manga screentone hover, squash-and-stretch press physics, and CSS `clip-path` sparkles deliver distinct anime polish without external image assets.
  - **Opportunities** *(covered in detail in [Section 4](#4-deep-dive-anime-theme-character-motifs--cursor--pointer-review))*:
    1. **Cursor & pointer mismatch**: Hovering a cel-shaded, sparkling button currently shows the standard OS arrow/hand cursor, breaking immersion compared to anime games and visual novels.
    2. **Sparkle clipping in tight containers**: `.ui-button::after` (`inset-block-start: -10px; inset-inline-end: -10px`) and `::before` (`-7px`) can clip slightly inside `overflow: hidden` parents or attached `ButtonGroup` seams.
    3. **Character motif hooks**: While the palette evokes a *magical-girl / idol* aesthetic, adding original chibi/magical-wand SVG cursors (and optional character-archetype sub-palettes) completes the "anime character" feel without IP risk.

---

### 3.5 Pixel (`pixelTheme`)

**Game Master** — Playful · Adventurous · Competitive

![Pixel theme light and dark preview](assets/theme-strip-pixel.svg)

- **Usage**: `<ThemeProvider theme={pixelTheme}>…</ThemeProvider>`
- **Visual Identity**: Authentic 8-bit console RPG / arcade aesthetic. Zero border-radius (`SQUARE`), disabled font smoothing (`-webkit-font-smoothing: none`), `Silkscreen` bitmap display headings + `Pixelify Sans` body, `0px` CSS borders replaced by a 4-way `3px` `box-shadow` (`--_ring`) that creates notched pixel corners, top-highlight / bottom-shadow bevelled buttons, conic-gradient checkerboard ghost hovers, 4×4 px dithered modal overlays, and 10 px segmented health-bar progress fills.
- **Best For**: Indie game portals, retro dashboards, leaderboards, pixel-art editors, and hackathons.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#f4f1e6` / `#ffffff` | `#0f1020` / `#191a30` |
| `text-primary` / `accent` | `#282a2d` / `#3b57fb` | `#f1f5f9` / `#3b57fb` |
| `style-ink` / `style-shadow` | `#1d1b33` / `#1d1b33` | `#e6e8ff` / `#3d5afe` |
| Contrast: `text-primary` on `bg` | `12.73:1` (AAA) | `17.19:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `5.33:1` (AA) | `5.33:1` (AA) |
| Contrast: `style-ink` on `bg` | `14.78:1` | `15.56:1` |

- **Review**:
  - **Strengths**: The `0px` border + `--_ring` 4-directional `box-shadow` trick produces genuine notched 8-bit corners across buttons, inputs, cards, alerts, and dialogs with minimal CSS.
  - **Notes**: `[data-ui-style='pixel'] *` sets `--_ring` on every descendant element; scoping it to the expressive control/surface selector list (or inheriting via custom properties without `*`) is lightweight today but worth keeping in mind on very deep DOM trees. `pixelTheme` is also the second strongest candidate (after `animeTheme`) for an optional 8-bit pixel arrow/hand cursor.

---

### 3.6 Brutalist (`brutalistTheme`)

**The Provocateur** — Bold · Blunt · Fearless

![Brutalist theme light and dark preview](assets/theme-strip-brutalist.svg)

- **Usage**: `<ThemeProvider theme={brutalistTheme}>…</ThemeProvider>`
- **Visual Identity**: Bold neo-brutalist poster aesthetic. Square `0` corners, `Space Grotesk` geometric typography, `3px` pure black (`#000000`) or off-white (`#f5f5f5`) borders, `5px` hard block shadows (`#000000` in light mode, `#ffd400` bright yellow in dark mode), flat `#ffd400` yellow primary buttons with heavy `#000000` text, and 60% yellow slab hover fills on ghost buttons.
- **Best For**: Design agencies, Gumroad/Figma-style creator storefronts, marketing landing pages, zines, and high-contrast interfaces.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#fffbe6` / `#ffffff` | `#111111` / `#1a1a1a` |
| `text-primary` / `accent` | `#282a2d` / `#ffd400` | `#f1f5f9` / `#ffd400` |
| `text-on-accent` | `#000000` | `#000000` |
| `style-ink` / `style-shadow` | `#000000` / `#000000` | `#f5f5f5` / `#ffd400` |
| Contrast: `text-primary` on `bg` | `13.84:1` (AAA) | `17.24:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `14.67:1` (AAA) | `14.67:1` (AAA) |
| Contrast: `style-ink` on `bg` | `20.19:1` (AAA) | `17.32:1` (AAA) |

- **Review**:
  - **Strengths**: Highest contrast ratios of all 8 themes (`14.67:1` button text, `20.19:1` outlines/links in light mode). Explicitly overrides `text-on-accent: '#000000'` and `accent-text` per scheme so bright yellow stays ultra-legible.
  - **Notes**: In Storybook's Manager toolbar (`manager.tsx`), Brutalist's swatch dot uses `#eab308` rather than `#ffd400` so the dot remains visible against white toolbar backgrounds — a nice detail.

---

### 3.7 Sketch (`sketchTheme`)

**The Thoughtful Teacher** — Curious · Warm · Creative

![Sketch theme light and dark preview](assets/theme-strip-sketch.svg)

- **Usage**: `<ThemeProvider theme={sketchTheme}>…</ThemeProvider>`
- **Visual Identity**: Hand-drawn wireframe notebook in light mode (`#fdfbf3` cream paper with a faint 24 px graphite graph-paper grid and `#33302b` graphite pencil outlines) that transforms into a dark-green classroom chalkboard (`#141e19` slate with `#efeadb` chalk outlines) in dark mode. Uses `Patrick Hand` handwriting, asymmetric elliptical `border-radius` values (`255px 15px 225px 15px / 15px 225px 15px 255px`) so boxes look hand-sketched, `-45deg` pencil-hatched hover fills, and subtle alternating `-0.6deg` / `+0.5deg` rotation on read-only cards.
- **Best For**: Wireframing/prototyping modes, whiteboards, study/note-taking apps, brainstorming tools, and educational products.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#fdfbf3` / `#ffffff` | `#141e19` / `#1b2821` |
| `text-primary` / `accent` | `#282a2d` / `#3368d7` | `#f1f5f9` / `#3368d7` |
| `style-ink` / `style-shadow` | `#33302b` / `rgb(51 48 43 / 28%)` | `#efeadb` / `rgb(0 0 0 / 45%)` |
| Contrast: `text-primary` on `bg` | `13.89:1` (AAA) | `15.59:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `5.12:1` (AA) | `5.12:1` (AA) |
| Contrast: `style-ink` on `bg` | `12.68:1` | `14.20:1` |

- **Review**:
  - **Strengths**: The notebook-to-chalkboard light/dark duality is clever and charming. `themes.css` uses `.ui-card:not(:has(input, textarea, [role='combobox']))` so form cards stay straight while display cards sit slightly askew like index cards on a desk.
  - **Notes**: Cards containing only `Select`, `Switch`, `Checkbox`, or `DatePicker` triggers (which render `<button>` rather than `<input>` / `[role='combobox']`) still receive the `±0.6deg` tilt; extending `:has(...)` with `.ui-select__trigger, .ui-switch, .ui-checkbox` would keep all form-control cards level if desired.

---

### 3.8 Neon (`neonTheme`)

**The Cyberpunk Maverick** — Mysterious · Cool · Futuristic

![Neon theme light and dark preview](assets/theme-strip-neon.svg)

<details>
<summary>Full App Shell screenshot (Neon · Dark)</summary>

![Neon Dark App Shell preview](../apps/storybook/visual/__snapshots__/app-shell-neon-dark-darwin.png)

</details>

- **Usage**: `<ThemeProvider theme={neonTheme}>…</ThemeProvider>`
- **Visual Identity**: 80s synthwave / cyberpunk grid. Pairs `Orbitron` sci-fi display headings (with `12px` glowing `text-shadow`) and `Exo 2` body copy, `0px` offset with `10px` blur shadows, a 40×40 px background coordinate grid, diagonal specular sheen on buttons, and an intensified dual outer + `inset` neon tube glow (`0 0 18px var(--_glow), inset 0 0 8px var(--_glow)`) on hover/focus. In dark mode (`#0c0420`), electric cyan outlines (`#2de2e6`) glow with hot magenta (`rgb(255 47 214 / 70%)`).
- **Best For**: Music/audio apps, esports & gaming dashboards, Web3/crypto visualizers, dark-first media apps, and synthwave landing pages.

| Token / Check | Light | Dark |
| --- | --- | --- |
| `bg` / `surface` | `#f8f4ff` / `#ffffff` | `#0c0420` / `#150a33` |
| `text-primary` / `accent` | `#282a2d` / `#af02c7` | `#f1f5f9` / `#af02c7` |
| `style-ink` / `style-shadow` | `#9b1fb8` / `rgb(0 190 220 / 55%)` | `#2de2e6` / `rgb(255 47 214 / 70%)` |
| Contrast: `text-primary` on `bg` | `13.28:1` (AAA) | `18.19:1` (AAA) |
| Contrast: `text-on-accent` on `accent` | `5.74:1` (AA) | `5.74:1` (AA) |
| Contrast: `style-ink` on `bg` | `5.90:1` | `12.46:1` |

- **Review**:
  - **Strengths**: Dark mode is striking (`18.19:1` text contrast, `12.46:1` cyan-on-midnight outlines) while light mode remains clean and legible (`#f8f4ff` lavender tint with purple ink and soft cyan glow).
  - **Notes**: Rightly documented as *"Best in dark mode"* — apps locking a page or section to Neon should consider `<ThemeProvider theme={neonTheme} defaultColorScheme="dark">`.

---

## 4. Deep Dive: Anime Theme Character Motifs & Cursor / Pointer Review

### 4.1 Should `animeTheme` Include an Anime Character?

**Short answer:** Keep the current cel-shaded hot-pink foundation (`#ff2e88` / `#cb0567`, `2.5px` sakura-pink ink outlines, manga screentone, and gold sparkles) and bring in the **"anime character" personality through original chibi / magical-girl SVG cursors** (plus optional character-archetype palette recipes) rather than embedding a specific licensed anime character or full-body illustration into component chrome.

Why this balance works best for `@yourorg/ui`:

1. **Zero IP / licensing risk**: Original anime motifs (magical star-wand, winged sakura arrow, chibi neko-paw, gloved anime pointer, sparkle burst) evoke classic anime UIs and visual novels while keeping the library 100% MIT/open-source safe.
2. **Respects the CSS bundle budget**: `styles.css` is currently `16.8 KB` gzipped against an `18.0 KB` budget (`1.2 KB` remaining). Two compact inline SVG cursors add only **~`0.35 KB` gzipped**, whereas embedded character illustrations would blow past the budget.
3. **Doesn't collide with app content**: Component libraries render inside data tables, forms, dialogs, and SaaS dashboards (`AppShell`). Custom anime cursors + button sparkles add unmistakable character charm everywhere the user moves the mouse without obstructing form fields or KPI cards.

---

### 4.2 Do `cursor` and `pointer` Need Adjustment?

**Yes — if `animeTheme` (or any expressive theme) introduces custom cursors, `@yourorg/ui`'s cursor CSS needs a token hook.**

#### Current Cursor Audit Across `packages/ui/src`

Currently, **no theme modifies `cursor`**. Across 10 component CSS files, there are **58 hardcoded `cursor:` declarations**:

| Cursor Value | Count | Where It Appears | Should `animeTheme` Override It? |
| --- | --- | --- | --- |
| *(default / inherited)* | Root | `.ui-theme` page background, cards, body copy, labels | **Yes** → Anime default arrow cursor (`--ui-style-cursor`) |
| `cursor: pointer` | 37 rules + UA `<a>` | `.ui-button`, `.ui-link` (via browser UA `a[href]`), `.ui-switch`, `.ui-checkbox`, `.ui-radio`, `.ui-choice__label`, `.ui-select__trigger`, `.ui-menu-item`, `.ui-tabs__trigger`, `.ui-pagination__item`, `.ui-sidebar__item`, `.ui-stepper__button`, `.ui-card[data-interactive]`, `.ui-table tbody tr[data-clickable]`, `.ui-tree__row`, `.ui-rating__option`, `.ui-carousel__nav`, `.ui-color__trigger`, etc. | **Yes** → Anime interactive pointer (`--ui-style-cursor-pointer`) |
| `cursor: not-allowed` | 17 rules | `:disabled`, `[data-disabled]`, `[aria-disabled='true']` controls | **No** — keep native `not-allowed` so disabled states remain unmistakable |
| `cursor: text` | 2 rules + UA inputs | `.ui-tag-input`, `.ui-combobox[data-multiple]`, `<input>`, `<textarea>` | **No** — keep native I-beam for precise text caret placement |
| `cursor: grab` / `grabbing` | 4 rules | `.ui-slider__thumb`, `.ui-drawer__handle`, `.ui-toast[data-swiping]` | **No** — keep native drag affordance |
| `cursor: progress` | 1 rule | `.ui-button[data-loading]` | **No** — keep native busy feedback |
| `cursor: crosshair` | 1 rule | `.ui-color__area` 2D saturation/value canvas | **No** — requires single-pixel colour picking precision |
| `cursor: col-resize` / `row-resize` | 2 rules | `.ui-resizable__handle` | **No** — keep native directional split-pane arrows |

#### Why Simply Setting `cursor` on `[data-ui-style='anime']` Is Not Enough

If you only set `cursor: url(...) 3 2, auto` on `[data-ui-style='anime']`:
1. Every `.ui-button`, `.ui-switch`, `.ui-select__trigger`, `.ui-tabs__trigger`, and `.ui-menu-item` explicitly sets `cursor: pointer`, and `<a class="ui-link" href="…">` receives `cursor: pointer` from the browser's user-agent stylesheet.
2. As soon as the user moves from a Card onto a Button or Link, the anime cursor abruptly snaps back to the standard OS hand pointer!

---

### 4.3 Recommended Implementation Blueprint (Anime SVG Cursors)

#### Visual Preview — Pick Your Preferred Option Before Code Changes

![Proposed Anime Cursor and Pointer Options A, B, and C](assets/anime-cursors-preview.svg)

| Option | Direction / Vibe | Default (`1×` / `2×`) | Pointer (`1×` / `2×`) | Hotspots (`default` / `pointer`) | Est. Bundle Impact |
| --- | --- | --- | --- | --- | --- |
| **Option A** *(Recommended)* | **Magical Star-Wand** — cel-shaded sakura arrow + winged golden star wand & sparkle tap | <img src="assets/cursor-anime-a-default.svg" width="28" height="28" alt="Option A default 1x" /> <img src="assets/cursor-anime-a-default.svg" width="52" height="52" alt="Option A default 2x" /> | <img src="assets/cursor-anime-a-pointer.svg" width="28" height="28" alt="Option A pointer 1x" /> <img src="assets/cursor-anime-a-pointer.svg" width="52" height="52" alt="Option A pointer 2x" /> | `(4, 3)` / `(6, 5)` | ~`0.35 KB` gzip |
| **Option B** | **Chibi Neko-Chan** — anime cat-spirit mascot character arrow + white chibi neko toe-bean paw | <img src="assets/cursor-anime-b-default.svg" width="28" height="28" alt="Option B default 1x" /> <img src="assets/cursor-anime-b-default.svg" width="52" height="52" alt="Option B default 2x" /> | <img src="assets/cursor-anime-b-pointer.svg" width="28" height="28" alt="Option B pointer 1x" /> <img src="assets/cursor-anime-b-pointer.svg" width="52" height="52" alt="Option B pointer 2x" /> | `(3, 3)` / `(8, 5)` | ~`0.42 KB` gzip |
| **Option C** | **Cel Crystal & Glove** — two-tone visual-novel crystal dart + star-cuff anime pointing glove | <img src="assets/cursor-anime-c-default.svg" width="28" height="28" alt="Option C default 1x" /> <img src="assets/cursor-anime-c-default.svg" width="52" height="52" alt="Option C default 2x" /> | <img src="assets/cursor-anime-c-pointer.svg" width="28" height="28" alt="Option C pointer 1x" /> <img src="assets/cursor-anime-c-pointer.svg" width="52" height="52" alt="Option C pointer 2x" /> | `(4, 3)` / `(13, 3)` | ~`0.34 KB` gzip |

> **Mix-and-match works too**: For example, **Option A's** crisp magical arrow (`default`) paired with **Option B's** chibi neko paw (`pointer`) or **Option C's** anime star-cuff pointing glove (`pointer`).

#### 1. Token Hook Strategy (`--ui-cursor-pointer` + `--ui-style-cursor`)

The cleanest, lowest-byte way to support custom theme cursors across all 63 components:

1. **Default cursor on expressive root (`expressive.css`)**:
   ```css
   [data-ui-style] {
     cursor: var(--ui-style-cursor, auto);
   }
   ```
2. **Pointer cursor token (`--ui-cursor-pointer`)**:
   - Either replace hardcoded `cursor: pointer` in component CSS with `cursor: var(--ui-cursor-pointer, pointer)` and add `cursor: var(--ui-cursor-pointer, pointer)` to `.ui-link` (zero net gzip increase after minification, and automatically respects `:disabled { cursor: not-allowed }` & `[data-loading] { cursor: progress }` specificity!), **or**
   - Scope a single rule in `expressive.css` for `a[href]`, `.ui-link`, and interactive controls `:not(:disabled, [data-disabled], [aria-disabled='true'], [data-loading])`.
   - Because `<ThemeProvider>` renders `<div data-ui-portal-root="">` *inside* `.ui-theme`, portaled `Dialog`, `Drawer`, `Popover`, `DropdownMenu`, and `CommandPalette` overlays inherit both cursor tokens automatically.

#### 2. Visual & UX Guardrails for SVG `url()` Cursors

- **Dual-contrast outline for Light & Dark modes**: Inline `data:image/svg+xml` cursors cannot read live DOM `var(--ui-...)` tokens. Give each SVG a **`1.5px` white outer halo + `2px` `#2b0f2e` dark-plum ink outline** (darker than the theme's `#e0337f` component ink on purpose: a cursor must stay visible over pink buttons too) so it stands out sharply over both `#fff7fb` light surfaces and `#180d1d` dark surfaces.
- **24×24 to 28×28 CSS px viewBox**: Fits comfortably within cross-browser custom cursor limits (32×32 standard) while matching `animeTheme`'s `2.5px` outline weight.
- **Exact `(x, y)` hotspot coordinates**:
  - Default arrow / star-wand tip: hotspot at **`3 2`** (top-left tip of the arrow/wand).
  - Interactive sparkle / chibi paw / gloved pointer: hotspot at **`7 2`** (exact pointing tip).
- **Mandatory keyword fallback**: Always end with `, auto` or `, pointer` (`url("...") 3 2, auto` and `url("...") 7 2, pointer`).

#### 3. Recommended Anime Cursor Pair (Original Magical-Girl / Chibi Motif)

- **Default Cursor (`style-cursor`) — Winged Magical Star Arrow**: A cel-shaded hot-pink (`#ff2e88`) anime pointer arrow with `#2b0f2e` plum ink outlines, a white outer halo, and a tiny gold (`#ffb300`) star crest at the tail.
- **Pointer Cursor (`cursor-pointer`) — Chibi Neko-Paw / Sparkling Wand Tap**: A cute cel-shaded chibi cat-paw (with pink toe-beans `#ff2e88` on a white glove `#ffffff` outlined in `#2b0f2e`) *or* a tilted magical star-wand emitting a gold 4-point sparkle (`#ffb300`) right at the click hotspot.

Example `animeTheme` token addition in `packages/ui/src/theme/themes.ts`:

```ts
// Winged sakura-pink cel-shaded arrow (hotspot: 3, 2)
const ANIME_CURSOR_DEFAULT =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E` +
  `%3Cpath d='M3 2l15 7.5-6.2 2.1L9.5 18z' fill='%23ff2e88' stroke='%23ffffff' stroke-width='3.5' stroke-linejoin='round'/%3E` +
  `%3Cpath d='M3 2l15 7.5-6.2 2.1L9.5 18z' fill='%23ff2e88' stroke='%232b0f2e' stroke-width='2' stroke-linejoin='round'/%3E` +
  `%3Cpath d='M4.8 4.2l9.2 4.6-4.2 1.4z' fill='%23ff9ec7'/%3E` +
  `%3Cpath d='M18 14l1.1 2.4 2.4 1.1-2.4 1.1L18 21l-1.1-2.4-2.4-1.1 2.4-1.1z' fill='%23ffb300' stroke='%232b0f2e' stroke-width='1.2'/%3E` +
  `%3C/svg%3E") 3 2, auto`;

// Chibi neko-paw / sparkle pointer on interactive elements (hotspot: 8, 3)
const ANIME_CURSOR_POINTER =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'%3E` +
  `%3Cpath d='M8 1.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z' fill='%23ffb300' stroke='%232b0f2e' stroke-width='1.1'/%3E` +
  `%3Cpath d='M13.5 9c3.8 0 6.8 3 6.8 6.8 0 3.5-2.6 6.2-6.8 6.2s-6.8-2.7-6.8-6.2C6.7 12 9.7 9 13.5 9z' fill='%23ffffff' stroke='%232b0f2e' stroke-width='2'/%3E` +
  `%3Cellipse cx='13.5' cy='17' rx='3.2' ry='2.5' fill='%23ff2e88'/%3E` +
  `%3Ccircle cx='9.8' cy='13.2' r='1.3' fill='%23ff2e88'/%3E` +
  `%3Ccircle cx='13.5' cy='12' r='1.4' fill='%23ff2e88'/%3E` +
  `%3Ccircle cx='17.2' cy='13.2' r='1.3' fill='%23ff2e88'/%3E` +
  `%3C/svg%3E") 8 3, pointer`;
```

> **Bonus reuse for other expressive themes**: Once `--ui-style-cursor` and `--ui-cursor-pointer` exist, `pixelTheme` can optionally define a crisp 8-bit staircase pixel arrow & pixel glove pointer using the exact same two tokens with zero extra component CSS!

---

### 4.4 Optional Character-Archetype Palette Variants

![Anime Character-Archetype Sub-Palettes Preview](assets/anime-character-archetypes.svg)

Because `animeTheme` is powered by `data-ui-style="anime"` in `expressive.css` and `themes.css`, any app can spin up character-inspired anime sub-themes in a few lines while keeping all cel-shading, screentone, sparkles, and anime fonts:

| Archetype | Vibe | Brand Seed | Sparkle (`anime-sparkle`) | Ink (`light` / `dark`) |
| --- | --- | --- | --- | --- |
| **Magical Sakura** *(built-in `animeTheme`)* | Magical girl / pop idol | `#ff2e88` | `#ffb300` / `#ffe066` | `#e0337f` / `#ffd9ec` |
| **Cyber Idol** | Futuristic virtual singer (teal & magenta) | `#00a896` | `#ff2e88` / `#ff7eb6` | `#0b282b` / `#c8fff9` |
| **Shonen Flame** | High-energy battle manga (crimson & gold) | `#e11d48` | `#ff9500` / `#ffd166` | `#1f0a10` / `#ffe4e8` |
| **Spirit Kitsune** | Mystical shrine / pastel violet | `#7c3aed` | `#f59e0b` / `#fde68a` | `#1e1035` / `#ede9fe` |

Example derivation:

```tsx
import { animeTheme, createTheme } from '@yourorg/ui';

export const cyberIdolAnimeTheme = createTheme({
  brand: '#00a896',
  style: 'anime', // inherits sparkles, cel-shading, screentone & anime cursors
  tokens: {
    radius: { sm: '8px', md: '12px', lg: '18px' },
  },
  components: {
    ...Object.fromEntries(
      Object.entries(animeTheme.vars)
        .filter(([k]) => k.startsWith('--ui-style-') || k.startsWith('--ui-font-'))
        .map(([k, v]) => [k.replace(/^--ui-/, ''), v]),
    ),
  },
  colors: {
    light: { bg: '#f2fdfb', 'style-ink': '#0b282b', 'style-shadow': '#0b282b', 'anime-sparkle': '#ff2e88' },
    dark: {
      bg: '#09191b', surface: '#102629', 'surface-subtle': '#173337', 'surface-muted': '#1f4146', border: '#2c585e',
      'style-ink': '#c8fff9', 'style-shadow': '#00a896', 'anime-sparkle': '#ff7eb6',
    },
  },
});
```

---

## 5. Expressive Style Token Reference

Every theme with a `style` name activates `packages/ui/src/styles/expressive.css`, which styles all 63 components from these tokens:

| Token (`components: { … }`) | CSS Custom Property | Default | What It Controls |
| --- | --- | --- | --- |
| `'style-border-width'` | `--ui-style-border-width` | `2px` | Border thickness on buttons, inputs, cards, dialogs, popovers, alerts, banners, tables, tabs |
| `'style-offset'` | `--ui-style-offset` | `0px` | Hard `X / Y` shadow offset (`1×` on controls, `1.6×` on surfaces, `2.2×` on hovered interactive cards, `1/3×` on pressed buttons) |
| `'style-blur'` | `--ui-style-blur` | `0px` | Shadow blur radius (`0px` for hard comic/brutalist offsets; `8px–10px` for Terminal/Neon glows) |
| `'style-press'` | `--ui-style-press` | `none` | CSS `transform` on `:active` solid & outline buttons (disabled under `prefers-reduced-motion: reduce`) |
| `'style-raise'` | `--ui-style-raise` | `none` | CSS `transform` on hovered interactive cards (`Card[data-interactive]:hover`) |
| `'style-button-fill'` | `--ui-style-button-fill` | `none` | `background-image` overlay on solid buttons (cel-shading sheen, 8-bit bevel, neon specular gradient) |
| `'style-button-weight'` | `--ui-style-button-weight` | `700` | Font weight on solid & outline buttons |
| `'style-button-case'` | `--ui-style-button-case` | `none` | `text-transform` on solid & outline buttons (no built-in theme sets it; available for custom themes) |
| `'style-hover-fill'` | `--ui-style-hover-fill` | `none` | `background-image` texture on hovered ghost buttons (screentone dots, 8-bit checker, pencil hatch) |
| `'style-hover-fill-size'` | `--ui-style-hover-fill-size` | `auto` | `background-size` for `style-hover-fill` |
| `'style-link-line'` | `--ui-style-link-line` | `solid` | `text-decoration-style` for `Link` and `Button[variant="link"]` (`wavy`, `dotted`, `dashed`) |
| `'style-divider'` | `--ui-style-divider` | `solid` | Border style on `Accordion.Item` dividers (`dashed`, `dotted`, `double`) |
| `'style-heading-shadow'` | `--ui-style-heading-shadow` | `none` | `text-shadow` on `Heading`, `Dialog.Title`, `Card.Title`, `EmptyState` title |
| `'style-bar-fill'` | `--ui-style-bar-fill` | `none` | `background-image` stripe/LED overlay on `Progress` bars |
| `'style-backdrop'` | `--ui-style-backdrop` | `none` | `background-image` pattern on modal/drawer `.ui-overlay` backdrops |
| `'style-backdrop-size'` | `--ui-style-backdrop-size` | `auto` | `background-size` for `style-backdrop` |
| `'style-page'` | `--ui-style-page` | `none` | `background-image` on the `[data-ui-style]` root (sketch graph paper, scanlines, broadsheet columns, neon grid) |
| `'style-page-size'` | `--ui-style-page-size` | `auto` | `background-size` for `style-page` |

Per-scheme expressive colour tokens (`colors: { light: { … }, dark: { … } }`):

| Colour Token | CSS Custom Property | Purpose |
| --- | --- | --- |
| `'style-ink'` | `--ui-color-style-ink` | Outlines on controls, surfaces, checkboxes, switches, avatars, badges, tabs, and table headers (tested at `>= 3:1` against `bg`) |
| `'style-shadow'` | `--ui-color-style-shadow` | Hard offset shadow or outer neon/phosphor glow colour |
| `'anime-sparkle'` | `--ui-color-anime-sparkle` | 8-point twinkle star fill on `animeTheme` buttons (`#ffb300` light / `#ffe066` dark) |

---

## 6. Cross-Theme Audit Findings & Next Steps

During this review of all 8 themes, several small codebase & documentation discrepancies surfaced that are worth addressing alongside any cursor updates:

1. **Add Anime custom cursor tokens (`--ui-style-cursor` & `--ui-cursor-pointer`)**:
   - Wire `--ui-style-cursor` on `[data-ui-style]` and `--ui-cursor-pointer` across interactive controls + `.ui-link`, then ship the original dual-outlined SVG star-arrow & chibi paw/sparkle pointer on `animeTheme` (keeping `text`, `not-allowed`, `progress`, `grab`, `crosshair`, and `*-resize` native).
2. ✅ **Done — moved `styles/themes.css` out of `core.css` in `packages/ui/scripts/build-css.mjs`** (`core.css` is now `15.4 KB` gzip; `themes.css` ships in `expressive.css` and `styles.css`):
   - `coreParts` (line 27) currently bundles `styles/themes.css` into `dist/core.css`, leaving `core.css` at `15.9 KB` gzip against its `16.0 KB` budget (`0.1 KB` margin) even though `themes.css` only targets expressive `[data-ui-style='…']` selectors. Bundling `themes.css` with `expressive.css` (and `styles.css`) instead of `core.css` frees headroom in `core.css` and matches the script's comment (which should also be updated from *"5 optional art-direction themes"* to *"7 built-in expressive themes"*).
3. ✅ **Done — synced theme counts in Storybook docs & templates**:
   - `apps/storybook/stories/UsageGuidelines.mdx` (line 97) still lists *"the 5 expressive themes (`animeTheme`, `pixelTheme`, `brutalistTheme`, `sketchTheme`, `neonTheme`)"* — update to **7 expressive themes** (adding `editorialTheme` and `terminalTheme`).
   - `apps/storybook/stories/AppShell.stories.tsx` (line 131) tip copy omits `editorial` and `terminal`.
4. ✅ **Done — loaded `@fontsource/jetbrains-mono` in Storybook (`apps/storybook`)**:
   - All expressive theme Fontsource packages are imported in `apps/storybook/.storybook/preview.tsx` except `@fontsource/jetbrains-mono` (used by `terminalTheme` and `CodeBlock`).
5. ✅ **Done — aligned `terminalTheme` with its comment in `packages/ui/src/styles/themes.css`**:
   - The `> ` console prompt `::before` prefix is now shipped on `.ui-card__title`.

Still open: item 1 (anime cursor tokens) and the Sketch `:has(...)` tilt refinement noted in [3.7](#37-sketch-sketchtheme).

---

## 7. Changelog: Personality Alignment

The themes were checked against the *Eight Distinct Personalities* design reference and adjusted where they did not match:

| Theme | Before | After |
| --- | --- | --- |
| Editorial | Pill buttons (`button-radius: 999px`) | Squared buttons on the `4px` radius |
| Terminal | Uppercase buttons; no prompt | Labels keep their case; `> ` prompt before card titles |
| Anime | Dark-plum `#2b0f2e` outlines and hard plum shadows (light) | Sakura-pink `#e0337f` outlines and soft pink `rgb(255 46 136 / 30%)` shadows (light) |
| Brutalist | Uppercase buttons | Labels keep their case (still heavy bold) |
| Sketch | 32 px ruled notebook lines | 24 px graph-paper grid |
| Neon | Uppercase buttons | Labels keep their case |
| All | Gallery showed names and style tags only | Gallery shows each persona and its traits |

Default and Pixel already matched the reference and are unchanged. Every theme still passes the contrast test suite in light and dark.
