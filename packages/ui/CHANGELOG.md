# @chenho1998/ui

## 0.4.0

### Minor Changes

- `16adbc1`: Visual refresh of the foundations — layered dark surfaces (`surface-raised`, `surface-overlay`, `surface-highlight`), unified 3:1 `border-input` field outlines, soft focus halos (`focus-halo`), custom neutral palette seeds (`createTheme({ neutral })`), density scaling (`createTheme({ scaling })`, `withScaling()`), RTL support (`dir="rtl"`), and built-in `LOCALES` (`en`, `zh`, `ja`, `es`, `ar`).
  - **12 new components (63 total)**: `AvatarGroup`, `CopyButton`, `SplitButton` (including `fullWidth`), `Code` & `CodeBlock`, `TagInput`, `PasswordField` (visibility toggle + 4-bar strength meter), `Fieldset`, `Sparkline`, `ProgressCircle`, `BarList`, `Meter`, and `Blockquote`.
  - **Component upgrades**: `Alert` `variant` (`soft` default, `outline`, `accent`); `Avatar` deterministic `tone="auto"` + `status` presence dots; `Combobox` `clearable` + `onCreateOption`; `Tabs` vertical orientation, `fullWidth`, `icon` & `badge` slots; `Pagination` `totalItems`, `pageSizeOptions` & `compact` mode; `Drawer` `side="bottom" | "top"` swipeable sheets; `Grid` `stretch`.
  - **Modular CSS & typography**: `@chenho1998/ui/core.css` (≤ 16 KB gzip), `@chenho1998/ui/expressive.css`, and `@chenho1998/ui/styles.css` (≤ 18 KB gzip); `FONT_STACKS` adds `roboto`, `plusJakartaSans`, `dmSans`, `ibmPlexSans`, `lora`, and `jetbrainsMono`.
  - **Expressive themes**: added `editorialTheme` (Lora broadsheet serif, warm newsprint paper, terracotta ink, double top-rule cards) and `terminalTheme` (JetBrains Mono CRT/LCD console, phosphor emerald glow, scanlines, segmented LED bars).
- `7159d39`: Extracted 40 tree-shakeable icons into `@chenho1998/icons` (re-exported from `@chenho1998/ui`), added `DataTable`, `Carousel`, `ColorPicker`, `Resizable`, and `Banner`, and replaced Radix wrappers for `ScrollArea`, `Avatar`, and `Progress` with lightweight native implementations.
- `6b18ff6`: Added `animeTheme`, `withFont()`, multi-select & async `Combobox`, and pointer swipe-to-dismiss on `Toaster`.
- `6867d02`: Added shared expressive style tokens (`components: { 'style-…' }`), `pixelTheme`, `brutalistTheme`, `sketchTheme`, `neonTheme`, and 20 navigation, form, data-display, and overlay components (`Sidebar`, `Stepper`, `Menubar`, `ContextMenu`, `Collapsible`, `SegmentedControl`, `ToggleGroup`, `PinInput`, `FileUpload`, `Rating`, `TimePicker`, `DateRangePicker`, `CommandPalette`, `HoverCard`, `Kbd`, `ScrollArea`, `Timeline`, `TreeView`, `Stat`, `DescriptionList`).

### Patch Changes

- Updated dependencies:
  - `@chenho1998/tokens@0.4.0`
  - `@chenho1998/icons@0.4.0`
