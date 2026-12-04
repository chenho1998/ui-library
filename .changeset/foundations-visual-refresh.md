---
'@yourorg/ui': minor
'@yourorg/tokens': minor
---

Visual refresh of the foundations, closer to current libraries (shadcn/ui, Radix Themes, Mantine) without giving up
contrast. Each change can be switched back; see the migration guide.

- Tokens: `border-input` (input, checkbox, switch and outline-button outline; the build checks 3:1 on `bg`, `surface`,
  `surface-raised` and `surface-overlay`), `surface-raised` and `surface-overlay` (derived from `surface`, lighter in
  dark mode only), `surface-highlight`, `focus-halo`, `shadow-xs`, and `focus-ring-width`, `focus-ring-offset`,
  `focus-halo-width`. The token build resolves derived colours and now runs 44 contrast checks (was 30).
- Fields (TextField, Textarea, Select, Combobox, NumberField, DatePicker, PinInput, ColorPicker hex) share one focus
  style: accent edge plus a soft halo, red for invalid fields, and a system-colour outline in forced-colours mode.
  Every other focus outline reads the focus-ring tokens.
- Lighter input, checkbox and outline-button outlines with a faint shadow; the switch's off state is a light track
  with an outline, and its thumb gets its own edge.
- Dark mode: cards and tables sit on `surface-raised`; dialogs, popovers, menus and toasts on `surface-overlay`, each
  with a faint light edge.
- `Alert` gains `variant`: `soft` (new default, tint only), `outline` and `accent` (bar on the starting edge, RTL-aware).
- `Avatar` gains `tone`: `auto` (new default, colour from the name, 5.3:1 or more in light and dark), `accent`, `neutral`.
- New `AvatarGroup` (overlapping avatars, `max` with a "+N" count, `size`), `CopyButton` (clipboard action with polite
  ARIA live confirmation), `Code` & `CodeBlock` (dark or surface-adaptive source frames with line numbers, highlighted
  lines and 1-click copy), and `TagInput` (Enter/comma chip entry, paste splitting, duplicate prevention, `maxTags` and
  native form `name`).
- `Grid` gains `stretch` (CSS `auto-fit`) so a short row fills its width; `Banner` wraps actions cleanly on narrow mobile viewports.
- `createTheme({ scaling })` and `withScaling(theme, scaling)` set density: spacing, control heights, icon sizes and type
  scale together (`0.9` → 36 px controls, `1.1` → 44 px), composable with any custom or built-in theme. Default unchanged.
- `FONT_STACKS` adds `roboto`, `plusJakartaSans`, `dmSans`, `ibmPlexSans`, `lora` and `jetbrainsMono` for 1-line `withFont()` theming.
- pixelTheme and neonTheme (light) and sketchTheme (dark) set their own `border-input` to keep 3:1 on their tinted pages.
- styles.css: 13.6 → 15.2 KB gzip (budget 16 KB).
