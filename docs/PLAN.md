# v0.5 plan: theme coverage, release readiness and component gaps

This plan comes from a review of `main` at `fd8498c` (13 Dec 2026):

- **Health:** lint, typecheck, 140 tests, size budgets, the Storybook build and CI on `main` all pass. Nothing is
  published to npm yet.
- **Themes:** the expressive theme stylesheet (`packages/ui/src/styles/expressive.css`) never targets PinInput,
  SegmentedControl, Menubar, Collapsible, Fieldset, Kbd or the FileUpload drop zone, so under every built-in theme
  they keep the default look while the inputs and cards around them change.
- **Gaps:** compared with shadcn/ui, Radix Themes, Mantine, Chakra, MUI, Ant Design and React Aria, the library has
  no form-level state, no full charts, no top navigation menu, no Toggle or AspectRatio, few hooks, a basic DataTable,
  and 40 icons.

Each item lists what "done" means. When an item is finished it is ticked and gets a **Verified** line that records
how it was checked. Items marked **(you)** need a repository owner and cannot be done from a pull request.

## Phase 1: Theme coverage (before the first npm release)

- [x] **1. Theme the components the expressive stylesheet misses.** PinInput boxes, SegmentedControl, Menubar,
      Collapsible, Fieldset, Kbd and the FileUpload drop zone get the theme's outline width, ink colour and offset
      shadow; Checkbox, Radio and the Slider thumb get the theme's hard shadow instead of the default soft one.
      *Done when* every one of them has the same outline as a TextField under each of the 7 built-in themes.
      **Verified:** the item 2 spec passes for all 7 themes; the brutalist, pixel and anime snapshots were checked by
      eye. Sidebar edges, the Collapsible divider and upcoming Stepper markers were found by the spec and fixed too.
- [x] **2. Guard theme coverage with tests.** A *Theme coverage* story renders every control and surface; a
      Playwright spec loads it under every built-in theme and fails if any control or surface is missing the
      theme's outline; visual snapshots of the story are taken under each theme.
      *Done when* the spec fails on `main`'s CSS and passes after item 1.
      **Verified:** `apps/storybook/visual/theme-coverage.spec.ts` failed on all 7 themes before item 1 (31 problems
      under brutalist, e.g. "`.ui-pin__box`: border width 1px, TextField has 3px") and passes on all 7 after it. The
      rest of the visual suite is unchanged.

## Phase 2: Release readiness

- [x] **3. Keep one set of visual baselines (Linux).** Remove the `-darwin` snapshots, drop the platform from the
      snapshot path, skip the visual suite with an explanation on other platforms, and add an on-demand workflow
      that regenerates the Linux baselines in CI.
      *Done when* no `-darwin` file is left and the suite passes on Linux.
      **Verified:** 18 `-darwin` files removed and the `-linux` suffix dropped; the suite finds all 25 baselines on
      Linux, and with the platform faked as macOS all 25 tests are skipped. `visual-baselines.yml` parses as YAML; it
      can only really be tested by running it on GitHub. Two older baselines (`banner-tones-light`,
      `app-shell-default`) differ from this container's rendering by 2–3% of pixels (fonts) but pass in CI, so they
      were left alone.
- [x] **4. Ship big optional features as their own entry point.** Add `@chenho1998/ui/charts` (its own JS entry, its
      own `charts.css`), give each new heavy component a size budget, and only raise the "Everything" budget by what
      the main entry actually grows.
      *Done when* `import { LineChart } from '@chenho1998/ui/charts'` builds, gets `'use client'`, and has a budget.
      *Changed:* `charts.css` is not bundled into `styles.css` after all: like the JS, it is opt-in, so apps without
      charts don't carry their styles (`styles.css` stays under its 18 KB budget).
      **Verified:** tsup builds `dist/charts.js` next to `dist/index.js`; both start with `'use client'` and import one
      shared chunk, which holds the single ThemeProvider context. An app-style bundle of
      `import … from '@chenho1998/ui/charts'` plus `import '@chenho1998/ui/charts.css'` resolves both through the
      package `exports`. Budgets: LineChart 5.8/7 KB, BarChart 6.3/7 KB, SegmentedBar 4.8/6 KB, all charts 8.1/9 KB,
      charts.css 1.0/2 KB; the main entry and "Everything" don't include them. Storybook aliases the subpath exactly.
      The chart colour tokens grew `core.css` 0.1 KB past 16 KB, so its budget is now 16.5 KB (measured 16.1).
- [ ] **5. Publish 0.5.0 to npm (you).** Add the `NPM_TOKEN` repository secret, set the `ENABLE_RELEASE` variable to
      `true`, merge this work, then merge the "Version Packages" pull request the release job opens.

## Phase 3: Small additions

- [x] **6. `Toggle`:** a single pressed/not-pressed button (`aria-pressed`), sizes and variants like ToggleGroup.
      **Verified:** unit tests (pressed state, keyboard, controlled, disabled, `preventDefault`, axe); the Button page's Toggles story renders without errors; an outline Toggle is in the theme coverage story and its pressed state is checked under all 7 themes.
- [x] **7. `AspectRatio`:** keeps media at a fixed ratio.
      **Verified:** unit test for the ratio; the AspectRatio docs page renders 16/9, 4/3 and square boxes without errors.
- [x] **8. Hooks:** `useDisclosure`, `useMediaQuery`, `useClipboard` and `useDebouncedValue`; `CopyButton` uses
      `useClipboard`.
      **Verified:** unit tests for each hook (callbacks fire once per change, media query updates and unsubscribes, clipboard success/timeout/failure, debounce timing); CopyButton's test updated because it now waits for the clipboard; the Hooks page was clicked through in a browser (dialog opens and closes, search filters after 300 ms).
- [x] **9. Icons:** add ArrowLeft, ArrowRight, Download, Mail, Lock, User, LogOut, Link, Heart, GripVertical, Image
      and Globe (40 → 52), and document how to use another icon set with the library's sizes.
      **Verified:** 52 icons; each new one renders decorative by default and as `role="img"` with `label` (12 parametrised tests); the icon gallery lists them automatically.

## Phase 4: Larger components

- [x] **10. Forms:** `useForm` (values, per-field and whole-form validation, sync or async, touched state,
      submit handling, reset) and `Form` (renders `<form noValidate>`, moves focus to the first invalid field on
      submit). Fields are wired with `form.getInputProps(name)`.
      **Verified:** 7 tests (submit blocked with every error shown and focus on the first invalid field, check on blur
      and clear on fix, async rules, stale async results ignored, whole-form validation with cross-field errors, server
      errors, reset, Checkbox/Switch errors linked for screen readers, axe). The Form page was filled in in a browser:
      empty submit focused "Workspace name" and showed 5 errors, "acme" showed the async error, a valid submit set
      `aria-busy` and showed the success toast, no console errors. Form + useForm + TextField is 2.9 KB gzip (budget
      4 KB). Checkbox and Switch gained an `error` prop for this.
- [x] **11. `NavigationMenu`:** a top navigation bar with dropdown panels (Radix Navigation Menu), keyboard and
      screen-reader support, themed like the other menus.
      **Verified:** 5 tests (labelled `nav`, panel buttons with `aria-expanded`, `aria-current` on the active link,
      Escape closes and returns focus, arrow keys reversed under `dir="rtl"`, `align="end"`, router links through
      `asChild` keep the icon and description, axe open and closed). In a browser: hover and Enter open a panel, Tab
      enters it, Escape closes it back on its trigger, ArrowRight moves to the next section, an `align="end"` panel's
      right edge meets its item's, a router link click marks the new page current; no console errors. Panels use the
      menu surface, so the theme coverage test checks them under all 7 themes (passes). 13.2 KB gzip on its own
      (budget 14 KB); the whole library grew 96.9 → 100.3 KB, so that budget is now 101 KB.
- [x] **12. Charts (`@chenho1998/ui/charts`):** `LineChart`, `AreaChart`, `BarChart` and `DonutChart` in SVG, with
      axes, grid lines, legend, keyboard-reachable tooltips, a screen-reader data table, and colours from tokens.
      *Changed:* `SegmentedBar` replaces `DonutChart`. A donut is hard to read for close values; a segmented bar shows
      one whole split into parts more exactly, and a horizontal `BarChart` compares the parts. `AreaChart` also stacks.
      **Verified:** 8 new tokens `--ui-color-chart-1` … `-8` (plus `-other`, `-grid`, `-axis`) for light and dark,
      checked with a colour-vision validator against this library's surfaces: lightness, chroma, colour-blind separation
      of neighbouring series (worst ΔE 11.8 light, 10.1 dark, target ≥ 8) and normal-vision separation all pass; 4 light
      colours are under 3:1 on white, which every chart offsets with its visible table view. 16 tests (round ticks,
      compact axis numbers, legend and fixed colour order, a pinned colour, a 9th series in grey, gaps for missing
      values, arrow keys/Home/End/Escape with the live readout, pointer tracking, table toggle, stacked areas reading
      raw values, grouped/stacked/horizontal bars with rounded outer ends and 2px gaps, values at bar ends, segmented
      shares, thin bars, locale strings, axe on each). In a browser, light and dark, and under brutalist, terminal,
      pixel and neon: hover and keyboard tooltips list every series, the live region reads "Feb: Active 21,621,
      Returning 11,616", Escape hides it, the Table button swaps in an aligned table, bar tooltips sit beside the
      hovered column; no console errors. Charts are on the theme coverage page too.
- [x] **13. DataTable upgrades:** column visibility menu, column resizing, sticky header and pinned first column,
      expandable rows, and virtualised rows for large unpaginated data.
      **Verified:** `DataTable` gains `columnToggle` (a Columns menu that stays open while you toggle, never hides the
      last column, skips `hideable: false`, and searches only shown columns); `Table` gains `resizableColumns`,
      `pinFirstColumn`, `renderExpanded` and `virtualize`. 9 new tests (menu, last column kept, keyboard and drag
      resize with `minWidth`, opt-out columns, pinned offsets after the selection column, expand button labels and
      `aria-controls`, controlled expansion, a 1,000-row window with spacers and `aria-rowindex`, data shrinking under a
      deep scroll offset, axe), 199 in all. In a browser, light and dark, left-to-right and right-to-left, and under
      brutalist, terminal and pixel: dragging a header edge widens it by exactly the distance dragged, arrow keys add
      10px, the first resize keeps every other column's width and line breaks, the pinned column and its edge line stay
      put while the table scrolls sideways (on the right in RTL), selected rows tint pinned cells too, the caption
      stays in view, Enter and Space open and close rows, 10,000 rows scroll with the header stuck and End reaches row
      10,001; no console errors. Found and fixed on the way: a search after scrolling to the bottom left an empty
      window, `:dir(rtl)` was compiled away by the CSS minifier (now `[dir='rtl']`, like the rest of the library), and
      the handle's focus ring now sits inside its cell. Expand, pin and resize are on the theme coverage page. Budgets
      raised by the measured growth: Everything 100.3 → 102.2 KB (budget 103), core.css 16.1 → 16.5 KB (budget 17),
      styles.css 17.7 → 18.1 KB (budget 18.5).

## Phase 5: Medium additions

- [x] **14. `CheckboxCard` and `RadioCard`:** large selectable cards for plans and settings.
      **Verified:** `CheckboxCard` (alone, or in `CheckboxCardGroup`, which keeps a list of values) and `RadioCard` in
      `RadioCardGroup`. Each card is a `<label>` around a real Radix checkbox or radio, so a click anywhere on it
      toggles; the title alone names the control and the price (`meta`) and description are its description; `icon`,
      extra content, `columns`, and `indicator` start, end or none. 7 tests (click anywhere, accessible name and
      description, values added and removed and submitted with the form, group disabled and error, controlled,
      columns, arrow keys reversed in RTL and skipping a disabled card, axe). In a browser, light and dark, LTR and RTL,
      and under brutalist and neon: clicking a description selects, arrow keys move and select, the focus ring sits on
      the card rather than the hidden-away control, a disabled card ignores clicks and is dimmed, `indicator="end"`
      and `"none"` place or hide the control, the price sits at the title's inline end; no console errors. Radix
      selects a radio only when a key is held for a moment, as real keys are; an instant synthetic key press moves
      focus without selecting, the same as the existing `RadioGroup`. Cards are on the theme coverage page, which now
      also checks that themes restyle them and their checked state. Everything budget 104 KB (103.3 measured).
- [x] **15. `SortableList`:** drag to reorder, with a keyboard alternative (Space to pick up, arrows to move, Space
      to drop, Escape to cancel) and screen-reader announcements.
      **Verified:** each row has a handle button named "Reorder …" that describes the keys; Space or Enter picks the row
      up (`aria-pressed`), the arrows and Home/End move a draft order, Space or Enter drops it, and Escape or leaving
      the list puts it back; an assertive live region says "Picked up … Position 2 of 5", "…, position 4 of 5",
      "Dropped …" or "Cancelled …". Dragging the handle (mouse, pen or touch) slides the other rows aside and stops at
      either end. `onReorder` fires once per drop that changed the order, with `{ from, to, key }`. 7 tests (keyboard
      flow with focus kept on the handle and every announcement, Home/End/Enter, Escape, leaving the list, disabled,
      pointer drag with shifted rows and the end stop, dropping in place and pointer cancel, axe). In a browser, light
      and dark, LTR and RTL, and under brutalist and neon: mouse drag, a touch drag through Chrome's touch input (the
      page does not scroll), the full keyboard flow, Escape, Tab-away and the disabled switch; no console errors.
      Fixed on the way: a row dragged to the very end landed one place short. On the theme coverage page. Budgets
      raised by the measured growth: Everything 105 KB (104.6), core.css 17.5 KB (16.96), styles.css 19 KB (18.58).
- [x] **16. `Editable`:** inline text that turns into an input; Enter saves, Escape cancels.
      **Verified:** the text is one button named by the field's label and the value ("Project name Q3 plan", hint
      "Edit"); clicking it or pressing Enter opens a field named by the label with the text selected. Enter saves,
      Escape cancels, focus leaving saves (`submitOnBlur={false}` cancels instead); a keyboard save or cancel returns
      focus to the text, a click elsewhere keeps focus where it went. Also `validate` (keeps the field open with an
      error), `multiline` (Shift+Enter for a new line), Save and Cancel buttons (pressing Cancel does not blur-save
      first, which Safari would otherwise do), `placeholder`, `disabled`, and controlled `editing`. It takes the font
      around it and is made of inline elements, so it is valid inside a heading. 8 tests (each of those, axe open and
      closed). In a browser, light and dark, LTR and RTL, and under brutalist and terminal: the heading's size and
      weight carry into the text and the field, opening it does not move the text by a pixel in either direction, the
      pencil appears on hover (always on touch screens), the empty-name error, Escape, Shift+Enter and both buttons,
      click-away saving and cancelling; values line up with the labels beside them; no console errors. On the theme
      coverage page, open and closed, and the spec checks the open field takes the theme's control border. Everything
      budget 106 KB (105.2 measured).
- [x] **17. `Image`:** shows a fallback when the image fails and a skeleton while it loads.
      **Verified:** the frame holds its space (`ratio`, `height`, or 16:9 until the picture arrives), pulses a skeleton
      while loading and fades the picture in; a picture the browser already has shows at once with no skeleton. A
      failure tries `fallbackSrc` once, then shows a picture icon or your `fallback`, still named by `alt`; `alt=""`
      keeps both hidden from screen readers. A new `src` starts over. 8 tests (each of those, axe while loading and
      failed). In a browser, light and dark, LTR and RTL, and under brutalist, terminal and pixel: three 4:3 covers fill
      their frames; with the network slowed, Reload shows skeletons in frames of the same size (cards do not move by a
      pixel) and the pictures arrive; a dropped request shows the fallback at the same size; fallbackSrc, custom
      fallback, `fit="contain"` and `radius="full"` (which follows the theme's full radius, square in the square
      themes); no console errors besides the deliberate 404. Expressive themes frame a picture like their other
      surfaces, except a cover directly inside a card, which the card already frames. On the theme coverage page
      (loaded and failed), checked against the surface recipe. Sizes: core.css 17.44 KB (budget 17.5), styles.css
      19.08 KB (budget raised to 19.5), Everything 105.7 KB (budget 106).

## Phase 6: Accessibility

- [x] **18. Screen-reader test scripts.** `docs/SCREEN_READER_TESTING.md` lists what to check per component with
      NVDA, JAWS, VoiceOver and TalkBack. Running the passes is a manual job for the team **(you)**.
      **Verified:** 120 checks with unique IDs, grouped by Storybook page; a script checks that every component page
      and every exported component is covered (layout primitives, Select's parts and ThemeProvider aside) and that
      every cross-reference points at a check. The names, counts and phrases it tells testers to listen for were read
      from the code and the stories, not guessed (for example "Picked up Review onboarding designs. Position 2 of 5.",
      "Digit 1 of 4", "Details for …"). It sets out which screen reader and browser pairs make a full pass, the keys for
      each, browse versus focus mode, and a results log. Checks marked **high risk** are the ones the code suggests may
      fail: custom arrow-key widgets in NVDA and JAWS browse mode (chart, resize handles, SortableList), and
      SortableList on touch screen readers, whose handle reacts to key presses but not to a screen reader's click or
      double-tap. Those need a real screen reader to settle, so they are written as checks rather than changed blind.

## Phase 7: Wrap-up

- [x] **19. Docs and release notes:** README counts and measurements, Storybook docs pages and sidebar order,
      changesets, and the roadmap.
      **Verified:** README: 102 components (counted from the built packages), 52 icons, 229 tests, 25 visual cases, 48
      contrast checks, and every size from `size.mjs` and the CSS build; the components table lists everything added
      in this plan, and all of its Storybook links exist in the built index. The Introduction page now counts
      components and icons from the packages and reads its version from `package.json`, so those numbers cannot go
      stale; its directory gained the 16 new entries (106 links, none broken). Usage guidelines, the Icons and
      Design tokens pages and the Themes gallery had old figures (63 components, 40 icons, 44 checks, CSS sizes):
      fixed. The migration guide has an "Upgrading to v0.5" section (no props removed; three changes that can show up:
      themes restyling more, CopyButton's `onCopy` timing, the removed `.ui-focusable` class), its 50 links checked.
      Sidebar order now matches the docs navigation (checked against the built index). Changesets reviewed: one per
      change, none breaking. Roadmap: what waits for review and what remains (publishing, the screen-reader passes,
      locale packs, Chromatic).
      **Found and fixed:** seven visual baselines were stale. Five were left behind by the Toggles story, the new icons
      and the Themes gallery wording; two had been captured before the page's font loaded, because
      `document.fonts.ready` only waits for faces already requested. Both specs now load every face the page's text
      uses before the screenshot (`visual/fonts.ts`). The seven were regenerated and reviewed, and the 25 cases then
      passed twice in a row unchanged.
      **Found, not fixed (recorded in the README and roadmap):** the built-in `zh`, `ja`, `es` and `ar` locale packs
      translate 33 to 35 of the 76 strings; the rest, most components since v0.4, fall back to English. Translations
      need native speakers to check them.
- [x] **20. Final check of every item**, one by one, with the results recorded here.
      **Verified** on `d11c795`. Whole repository: lint, typecheck (icons, ui, storybook and the tests), build, 48
      contrast checks, 229 tests in 16 files, 11 of 11 size budgets, CSS budgets (core 17.4 of 17.5 KB, styles 19.1 of
      19.5 KB, charts 1.0 of 2 KB), 25 of 25 visual cases. Every Storybook page (151, 46 of them docs pages) was
      rendered in light/default/LTR, dark/brutalist/RTL and dark/neon/LTR: none rendered empty or logged an error
      (the stories' deliberate 404s aside). Then item by item:
      - **1.** The theme coverage spec passes under all 7 themes.
      - **2.** The guard still works: with PinInput taken out of the theme's control list and Image out of its surface
        list in the built CSS, the spec failed under all 7 themes and named both (".ui-pin__box: border width 1px,
        TextField has 2px", ".ui-image: no shadow, Card has one"); with the CSS restored, all 25 cases pass.
      - **3.** No `-darwin` snapshot is left (25 Linux baselines). With the platform faked as macOS, all 25 cases are
        skipped. `visual-baselines.yml` runs on demand, only off `main`.
      - **4.** `exports` lists `./charts` and `./charts.css`. No chart code or chart CSS is in `index.js`, `styles.css` or
        `core.css`. `npm pack --dry-run` includes the four `charts.*` files.
      - **5.** Not done; it needs a repository owner. The release job runs only on `main` with `ENABLE_RELEASE` set to
        `true` and publishes with `NPM_TOKEN`; the changesets config publishes with public access.
      - **6, 7, 9.** `Toggle` and `AspectRatio` are exported and unit-tested; 52 icons, excluding `createIcon`.
      - **8.** All four hooks are exported. On the Hooks page the dialog opens and closes, and the search filters after
        the debounce.
      - **10.** On the Form page, an empty submit focuses the first field and shows 5 errors. "acme" shows the async
        error. A valid submit sets `aria-busy` and shows the toast.
      - **11.** Hover opens a panel under 4 themes, Enter opens it, Escape closes it with focus back on its trigger,
        arrow keys move between sections (reversed in RTL), and `aria-current` is set.
      - **12.** Hover and keyboard tooltips work, the live region reads the values, Escape hides the tooltip, the Table
        button swaps in the table, and the bar and segment tooltips work.
      - **13–17.** Each component's browser script was run in light/default/LTR and dark/brutalist/RTL, with no failures.
        Every check passed in both: DataTable 27, CheckboxCard/RadioCard 16, SortableList 15, Editable 16 and Image 17.
        Image also passed in dark/terminal/RTL and light/pixel/LTR.
      - **18.** 120 checks, with no duplicate IDs and no broken cross-references. Every component page is covered.
      - **19.** The sidebar matches the docs navigation. The README, Introduction and migration guide links resolve.
        The Introduction shows 102 components and 52 icons.

## Not planned

These exist in one or two of the libraries above but are niche, heavy, or better served by a dedicated package:
guided tours (Ant Design Tour), Cascader, Transfer, TreeSelect, QR code, watermark, a rich-text editor and a full
event calendar.
