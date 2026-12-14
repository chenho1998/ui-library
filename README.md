# @chenho1998/ui — component library

[![Live Storybook](https://img.shields.io/badge/Storybook-Live%20Preview-2c5df5?logo=storybook&logoColor=white)](https://chenho1998.github.io/ui-library/)

A themeable, accessible React component library: **102 components** and **52 icons** built on design tokens, with Radix UI
handling complex overlay, focus, keyboard and ARIA behaviour.

> **Live preview:** [chenho1998.github.io/ui-library](https://chenho1998.github.io/ui-library/) ·
> [Themes gallery](https://chenho1998.github.io/ui-library/?path=/story/getting-started-themes--gallery) ·
> [Design tokens](https://chenho1998.github.io/ui-library/?path=/docs/foundations-design-tokens--docs) ·
> [Icons](https://chenho1998.github.io/ui-library/?path=/docs/foundations-icons--docs) ·
> [App shell](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard) ·
> [Usage guidelines](https://chenho1998.github.io/ui-library/?path=/docs/getting-started-usage-guidelines--docs) ·
> [Migration guide](https://chenho1998.github.io/ui-library/?path=/docs/getting-started-migration-guide--docs)

| Package | What it is |
| --- | --- |
| `packages/tokens` → `@chenho1998/tokens` | Token source (`src/tokens.json`), OKLCH palette generator, CSS variables + TS + Tailwind v4 preset (`@chenho1998/tokens/tailwind.css`). The build **fails** if any text/background pair misses WCAG contrast. ([Design tokens](https://chenho1998.github.io/ui-library/?path=/docs/foundations-design-tokens--docs)) |
| `packages/icons` → `@chenho1998/icons` | Standalone, tree-shakeable 52-icon SVG set and `createIcon` helper (`sideEffects: false`), also re-exported by name from `@chenho1998/ui`. ([Icons preview](https://chenho1998.github.io/ui-library/?path=/docs/foundations-icons--docs)) |
| `packages/ui` → `@chenho1998/ui` | Components, `ThemeProvider` (`dir` + `LOCALES`), `createTheme`, `withFont`, `withScaling`, `core.css`, `expressive.css`, `styles.css`. |
| `apps/storybook` → `@chenho1998/storybook` | Storybook 10 docs site: branded sidebar, interactive Theme Builder, templates, playgrounds, inline scheme/theme/density/font/RTL switchers, and Playwright visual regression suite. ([Live site](https://chenho1998.github.io/ui-library/)) |

## Quick start

Requires Node 22+ (see `.nvmrc`).

```bash
pnpm install
pnpm build            # tokens → icons → ui (contrast checks + minified CSS budget run here)
pnpm lint             # ESLint (TypeScript, React hooks, jsx-a11y) and Stylelint
pnpm typecheck        # tsc across @chenho1998/icons, @chenho1998/ui and @chenho1998/storybook
pnpm test             # 140 unit, interaction and axe accessibility tests
pnpm size             # bundle-size budgets
pnpm storybook        # http://localhost:6006
pnpm build-storybook  # static build in apps/storybook/storybook-static
pnpm test:visual      # Playwright visual regression against built Storybook (Linux only, see below)
```

## Using it in an app

```bash
pnpm add @chenho1998/ui    # also installs @chenho1998/tokens and @chenho1998/icons
```

```tsx
import '@chenho1998/ui/styles.css';
import { ThemeProvider, Toaster, Button, TextField, toast } from '@chenho1998/ui';

export function App() {
  return (
    <ThemeProvider defaultColorScheme="system" storageKey="color-scheme">
      <TextField label="Email" type="email" required />
      <Button onClick={() => toast.success('Saved')}>Save</Button>
      <Toaster />
    </ThemeProvider>
  );
}
```

To avoid a flash of the wrong theme, put `getThemeScript('color-scheme')` in an inline `<script>` in the document head.

### Charts

Charts ship from their own entry point, so apps that don't draw charts never load them:

```tsx
import '@chenho1998/ui/charts.css'; // once, next to styles.css or core.css
import { LineChart, AreaChart, BarChart, SegmentedBar } from '@chenho1998/ui/charts';

<BarChart
  label="Revenue by region, 2026"
  data={[{ quarter: 'Q1', apac: 182, emea: 240 }, { quarter: 'Q2', apac: 205, emea: 228 }]}
  index="quarter"
  series={[{ key: 'apac', label: 'APAC' }, { key: 'emea', label: 'EMEA' }]}
/>;
```

Series take `--ui-color-chart-1` … `-8` in a fixed order, checked for colour-blind readers in light and dark mode. Every
chart has a tooltip you can reach with the arrow keys and a table view of all its values.

## Theming

```tsx
const acme = createTheme({
  brand: '#7c3aed',                         // whole brand palette generated in OKLCH
  neutral: '#64748b',                       // optional custom neutral palette seed
  tokens: { radius: { md: '6px' } },        // global token overrides
  colors: { dark: { bg: '#0b0b10' } },      // per-scheme semantic overrides
  components: { 'button-radius': '999px' }, // component tokens
  scaling: 0.9,                             // density: 0.9 → 36 px controls, 1.1 → 44 px
});
<ThemeProvider theme={acme}>…</ThemeProvider>
```

`scaling` multiplies spacing, control heights, icon sizes and type together and works with every theme — pass it to
`createTheme({ scaling })` or apply it to an existing theme via `withScaling(animeTheme, 0.9)`
([compare densities](https://chenho1998.github.io/ui-library/?path=/story/getting-started-themes--gallery)).

Surfaces have three levels: `surface` (fields), `surface-raised` (cards and tables) and `surface-overlay` (menus,
popovers, dialogs, toasts). They are the same white in light mode; in dark mode each level is a little lighter and gets
a faint light edge (`surface-highlight`), because shadows barely show on dark pages. Inputs, checkboxes and switches
are outlined with `border-input`, which the token build keeps at 3:1 or more on every surface.

### Built-in themes

One theme switch restyles every component, in light and dark; there is nothing else to import or wrap ([compare all side by side](https://chenho1998.github.io/ui-library/?path=/story/getting-started-themes--gallery) · [full catalog & design review](docs/THEMES.md)):

```tsx
import { ThemeProvider, pixelTheme } from '@chenho1998/ui';

<ThemeProvider theme={pixelTheme}>…</ThemeProvider>
```

| Theme | Look | Fonts (Fontsource package) | Preview |
| --- | --- | --- | --- |
| `editorialTheme` | *The Intellectual* — broadsheet: warm newsprint paper, terracotta ink, double-rule cards, serif type, squared buttons | Lora | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:editorial;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:editorial;scheme:dark) |
| `terminalTheme` | *The Operator* — CRT & LCD console: monospace type, phosphor emerald glow, `>` prompt card titles, scanlines, 2 px corners, segmented LED bars | JetBrains Mono | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:terminal;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:terminal;scheme:dark) |
| `animeTheme` | *The Cheerful Companion* — hot pink, cel-shaded buttons, 2.5 px sakura-pink outlines, squashy offset shadows, sparkles, screentone, wavy links | Mochiy Pop One, M PLUS Rounded 1c | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:anime;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:anime;scheme:dark) |
| `pixelTheme` | *Game Master* — 8-bit: square notched outlines, bevelled buttons, checker hover, dithered backdrop | Silkscreen, Pixelify Sans | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:pixel;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:pixel;scheme:dark) |
| `brutalistTheme` | *The Provocateur* — thick black borders, flat yellow, big hard shadows, square corners, heavy bold buttons | Space Grotesk | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:brutalist;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:brutalist;scheme:dark) |
| `sketchTheme` | *The Thoughtful Teacher* — wobbly pencil outlines, handwriting, hatched hover, graph-paper grid; a chalkboard in dark mode | Patrick Hand | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:sketch;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:sketch;scheme:dark) |
| `neonTheme` | *The Cyberpunk Maverick* — synthwave: glowing magenta and cyan outlines, grid background; best in dark mode | Orbitron, Exo 2 | [Light](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:neon;scheme:light) · [Dark](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard&globals=theme:neon;scheme:dark) |

Every theme passes the same contrast checks as the default theme (tested). Their CSS ships inside `styles.css` and only
applies under that theme. Without the fonts installed, each theme falls back to similar system fonts.

### Style tokens (make your own expressive theme)

The built-in themes are plain `createTheme()` calls: a `style` name plus style tokens, read by one shared stylesheet.

```tsx
const comic = createTheme({
  brand: '#ff5a1f',
  style: 'comic', // any name turns the expressive styles on
  components: {
    'style-border-width': '3px',                  // outlines on controls and surfaces
    'style-offset': '4px',                        // hard offset shadow (use style-blur for glows)
    'style-press': 'translate(3px, 3px)',         // how buttons move when pressed
    'style-hover-fill': 'radial-gradient(currentcolor 1px, transparent 1.5px)', // ghost hover texture
    'style-link-line': 'wavy',
  },
  colors: { light: { 'style-ink': '#111', 'style-shadow': '#111' }, dark: { 'style-ink': '#fff', 'style-shadow': '#ff5a1f' } },
});
```

Other tokens: `style-blur`, `style-raise`, `style-button-fill`, `style-button-weight`, `style-button-case`,
`style-heading-shadow`, `style-divider`, `style-bar-fill`, `style-backdrop`, `style-page` (each with `-size` where it is a
background).

### Fonts

Any theme can use one font everywhere (except code) via `FONT_STACKS` (`inter`, `roboto`, `plusJakartaSans`, `dmSans`, `ibmPlexSans`, `spaceGrotesk`, `lora`, `openDyslexic`, `system`, `jetbrainsMono`, plus the expressive theme faces):

```tsx
import { FONT_STACKS, withFont, animeTheme } from '@chenho1998/ui';

<ThemeProvider theme={withFont(undefined, FONT_STACKS.roboto)}>…</ThemeProvider>
<ThemeProvider theme={withFont(animeTheme, FONT_STACKS.openDyslexic, { displayWeight: 700 })}>…</ThemeProvider>
```

The library ships no font files. Load the faces a theme uses from Fontsource packages, so nothing depends on a font CDN:

```ts
import '@fontsource/roboto/400.css';             // FONT_STACKS.roboto (also 500.css, 600.css, 700.css)
import '@fontsource/opendyslexic/400.css';       // FONT_STACKS.openDyslexic (also 700.css)
import '@fontsource/m-plus-rounded-1c/400.css';  // anime body (also 500.css, 700.css)
import '@fontsource/mochiy-pop-one/400.css';     // anime headings
```

Library CSS sits in `@layer ui.reset, ui.tokens, ui.components`, so any ordinary app CSS overrides it without `!important`.
Overlays portal into the `ThemeProvider` root, so dialogs and menus inherit the theme (including nested themes).

## Components

| Category | Components | Preview |
| --- | --- | --- |
| Foundations | Design tokens (`@chenho1998/tokens`), `ThemeProvider`, `createTheme`, `withFont`, `withScaling`, 8 themes (Default + 7 built-in presets), `@chenho1998/icons` (52 icons + `createIcon`) | [Design tokens](https://chenho1998.github.io/ui-library/?path=/docs/foundations-design-tokens--docs) · [Icons](https://chenho1998.github.io/ui-library/?path=/docs/foundations-icons--docs) · [Themes](https://chenho1998.github.io/ui-library/?path=/story/getting-started-themes--gallery) |
| Inputs & Actions | [Button](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-button--docs), IconButton, CopyButton, SplitButton, ButtonGroup, Toggle, Link, Field, Fieldset, TextField, PasswordField, Textarea, [TagInput](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-taginput--docs), Checkbox, RadioGroup, Switch, Select, Slider, NumberField, Combobox (single, multiple, async), DatePicker (+ Calendar), DateRangePicker, TimePicker, [ColorPicker](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-colorpicker--docs), [SegmentedControl](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-segmentedcontrol--docs), ToggleGroup, [PinInput](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-pininput--docs), [FileUpload](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-fileupload--docs), [Rating](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-rating--docs), [Form](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-form--docs) (+ `useForm`), [CheckboxCard & RadioCard](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-checkboxcard-radiocard--docs) (+ groups), [Editable](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-editable--docs) | [Button](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-button--docs) · [Text & Forms](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-text-forms--docs) · [TagInput](https://chenho1998.github.io/ui-library/?path=/docs/inputs-actions-taginput--docs) |
| Data Display | [DataTable](https://chenho1998.github.io/ui-library/?path=/docs/data-display-datatable--docs) (column menu, resizable and pinned columns, expandable and virtualised rows), [SortableList](https://chenho1998.github.io/ui-library/?path=/docs/data-display-sortablelist--docs), [Image](https://chenho1998.github.io/ui-library/?path=/docs/data-display-image--docs), [LineChart](https://chenho1998.github.io/ui-library/?path=/docs/data-display-linechart--docs) (+ AreaChart), [BarChart](https://chenho1998.github.io/ui-library/?path=/docs/data-display-barchart--docs) and [SegmentedBar](https://chenho1998.github.io/ui-library/?path=/docs/data-display-segmentedbar--docs) from `@chenho1998/ui/charts`, [Charts](https://chenho1998.github.io/ui-library/?path=/docs/data-display-charts--docs) (Sparkline, ProgressCircle, BarList, Meter), [CodeBlock](https://chenho1998.github.io/ui-library/?path=/docs/data-display-codeblock--docs) (+ Code), [Carousel](https://chenho1998.github.io/ui-library/?path=/docs/data-display-carousel--docs), Card, Blockquote, Avatar (+ AvatarGroup), Badge, Tag, Accordion, Table, EmptyState, [Timeline](https://chenho1998.github.io/ui-library/?path=/docs/data-display-timeline--docs), [TreeView](https://chenho1998.github.io/ui-library/?path=/docs/data-display-treeview--docs), [Stat](https://chenho1998.github.io/ui-library/?path=/docs/data-display-stat--docs), [DescriptionList](https://chenho1998.github.io/ui-library/?path=/docs/data-display-descriptionlist--docs) | [DataTable](https://chenho1998.github.io/ui-library/?path=/docs/data-display-datatable--docs) · [Charts](https://chenho1998.github.io/ui-library/?path=/docs/data-display-charts--docs) · [CodeBlock](https://chenho1998.github.io/ui-library/?path=/docs/data-display-codeblock--docs) |
| Feedback | [Banner](https://chenho1998.github.io/ui-library/?path=/docs/feedback-banner--docs), Alert (soft, outline, accent), Toast (`toast()` + `.info`/`.success`/`.warning`/`.error`/`.promise` + `<Toaster />`), Spinner, Progress, Skeleton | [Banner](https://chenho1998.github.io/ui-library/?path=/docs/feedback-banner--docs) · [Alerts & Toasts](https://chenho1998.github.io/ui-library/?path=/docs/feedback-alerts-toasts--docs) |
| Navigation & Layout | [Resizable](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-resizable--docs), [Sidebar](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-sidebar--docs), [Stepper](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-stepper--docs), [Menus](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-menus--docs) (Menubar & ContextMenu), [Tabs & Pagination](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-tabs-pagination--docs) (+ Breadcrumbs), [NavigationMenu](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-navigationmenu--docs), [Collapsible](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-collapsible--docs), [AspectRatio](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-aspectratio--docs), Box, Stack, Grid, Container, Text, Heading, Divider, VisuallyHidden | [Resizable](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-resizable--docs) · [Sidebar](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-sidebar--docs) · [Tabs & Pagination](https://chenho1998.github.io/ui-library/?path=/docs/navigation-layout-tabs-pagination--docs) |
| Overlays & Utilities | [CommandPalette](https://chenho1998.github.io/ui-library/?path=/docs/overlays-utilities-commandpalette--docs) (Cmd+K), Dialog, AlertDialog, Drawer, Popover, Tooltip, DropdownMenu (with submenus), [HoverCard](https://chenho1998.github.io/ui-library/?path=/docs/overlays-utilities-hovercard--docs), [Kbd & ScrollArea](https://chenho1998.github.io/ui-library/?path=/docs/overlays-utilities-kbd-scrollarea--docs), [hooks](https://chenho1998.github.io/ui-library/?path=/docs/overlays-utilities-hooks--docs) (`useDisclosure`, `useMediaQuery`, `useClipboard`, `useDebouncedValue`, `useControllableState`) | [CommandPalette](https://chenho1998.github.io/ui-library/?path=/docs/overlays-utilities-commandpalette--docs) · [Dialogs & Drawers](https://chenho1998.github.io/ui-library/?path=/docs/overlays-utilities-dialogs-drawers--docs) |
| Templates | App Shell (Sidebar + Banner + CommandPalette + Stats + Stepper + Timeline), Settings Page, Authentication, Pricing & Billing | [App Shell](https://chenho1998.github.io/ui-library/?path=/story/templates-app-shell--dashboard) · [Settings Page](https://chenho1998.github.io/ui-library/?path=/story/templates-settings-page--settings-page) · [Authentication](https://chenho1998.github.io/ui-library/?path=/story/templates-authentication--authentication-flow) · [Pricing & Billing](https://chenho1998.github.io/ui-library/?path=/story/templates-pricing-billing--pricing-and-billing) |

## Measured today

| Check | Result |
| --- | --- |
| Components | 102 React components: 98 from `@chenho1998/ui` (layout primitives and Select's parts included) and 4 charts from `@chenho1998/ui/charts` |
| Tests | 229 passing in 16 files; 14 of them run axe on what they render, an open Dialog and Drawer included |
| Visual tests | 25 Playwright cases: 18 visual regression cases across stories, docs pages, light/dark modes and expressive themes, and 7 theme coverage checks that every built-in theme restyles every control and surface (plus optional Chromatic in CI) |
| Lint & types | ESLint, Stylelint and TypeScript (`tsc --noEmit` across packages and Storybook) clean, run in CI |
| Contrast | 24 token pairs checked in light and dark (48 checks), all pass, including input outlines on every surface; all built-in themes pass the core pairs |
| Button | 2.5 KB gzip (budget 3 KB) |
| TextField with Field | 1.7 KB gzip (budget 4 KB) |
| Form with `useForm` and TextField | 2.9 KB gzip (budget 4 KB) |
| Dialog (incl. Radix focus trap and scroll lock) | 14.6 KB gzip (budget 15 KB) |
| NavigationMenu (incl. its Radix primitive) | 13.2 KB gzip (budget 14 KB) |
| Typical page (Button, TextField, Dialog, ThemeProvider) | 16.7 KB gzip (budget 30 KB) |
| Everything in `@chenho1998/ui` | 105.7 KB gzip (budget 106 KB) |
| `@chenho1998/ui/charts` | LineChart 5.8 KB, BarChart 6.3 KB, SegmentedBar 4.8 KB, all four 8.1 KB gzip (budgets 7, 7, 6 and 9 KB) |
| `core.css` (minified, every component + Default theme) | 17.4 KB gzip (budget 17.5 KB) |
| `styles.css` (minified, every component + all 8 themes) | 19.1 KB gzip (budget 19.5 KB) |
| `charts.css` | 1.0 KB gzip (budget 2 KB) |

## Known gaps (next steps)

- **Manual screen-reader passes** (NVDA, JAWS, VoiceOver, TalkBack) and an external accessibility audit are still to do; automated axe checks pass. [`docs/SCREEN_READER_TESTING.md`](docs/SCREEN_READER_TESTING.md) is the script for the passes, with the checks most likely to fail marked high risk (custom arrow-key widgets in NVDA and JAWS browse mode, and reordering a SortableList with a touch screen reader).
- **Locale packs**: the built-in `zh`, `ja`, `es` and `ar` packs translate 33 to 35 of the 76 strings; the rest (most components added since v0.4) fall back to English until translated. Pass your own through `ThemeProvider`'s `locale`.
- **Chromatic** is wired in `ci.yml` (`chromaui/action@v18`) and activates automatically once a `CHROMATIC_PROJECT_TOKEN` repository secret is added.
- Figma library and Code Connect are design-side work and not part of this repo.

## Visual tests

`pnpm test:visual` compares screenshots of the built Storybook with the baselines in
`apps/storybook/visual/__snapshots__`, and checks that every built-in theme restyles every component
(`visual/theme-coverage.spec.ts`). There is one set of baselines, rendered on Linux like CI; on macOS and Windows the
suite is skipped because text renders differently there. After an intended visual change, update the baselines on
Linux with `pnpm test:visual:update`, or run the **Update visual baselines** workflow (Actions → Run workflow → your
branch), which re-renders them on CI's runner and commits the ones that changed.

## Releasing

Every PR that changes a package runs `pnpm changeset`. On `main`, the Changesets action opens a release PR; merging it
publishes `@chenho1998/tokens`, `@chenho1998/icons`, and `@chenho1998/ui` together, as public packages, and updates
their changelogs.

Publishing is off until two one-time settings exist in the GitHub repository (Settings → Secrets and variables →
Actions):

1. A repository **secret** `NPM_TOKEN`: an npm automation or granular access token that can publish to the
   `@chenho1998` scope.
2. A repository **variable** `ENABLE_RELEASE` set to `true`.

## License

[MIT](LICENSE)
