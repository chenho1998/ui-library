import iconsPkg from '../../../packages/icons/package.json';
import tokensPkg from '../../../packages/tokens/package.json';
import uiPkg from '../../../packages/ui/package.json';

export interface ComponentToken {
  name: string;
  kind: 'color' | 'radius' | 'shadow' | 'size';
  role: string;
}

interface KeyboardShortcut {
  keys: string[];
  action: string;
}

export interface ComponentDocMeta {
  packageName: '@chenho1998/ui' | '@chenho1998/ui/charts' | '@chenho1998/icons' | '@chenho1998/tokens';
  since: 'v0.1' | 'v0.2' | 'v0.3' | 'v0.4' | 'v0.5';
  sourcePath: string;
  cssPath?: string;
  imports: string[];
  summary: string;
  keyboard?: KeyboardShortcut[];
  tokens: ComponentToken[];
  themeSnippet?: string;
}

export interface NavEntry {
  title: string;
  category: string;
  label: string;
  href: string;
}

const REPO_URL = 'https://github.com/chenho1998/ui-library';
export const CURRENT_VERSION = `v${uiPkg.version}`;
export const PACKAGE_VERSIONS: Record<ComponentDocMeta['packageName'], string> = {
  '@chenho1998/ui': `v${uiPkg.version}`,
  '@chenho1998/ui/charts': `v${uiPkg.version}`,
  '@chenho1998/icons': `v${iconsPkg.version}`,
  '@chenho1998/tokens': `v${tokensPkg.version}`,
};

export function githubBlobUrl(filePath: string) {
  return `${REPO_URL}/blob/main/${filePath}`;
}

export function githubHistoryUrl(filePath: string) {
  return `${REPO_URL}/commits/main/${filePath}`;
}

/** Exact sidebar order used for MUI-style Previous / Next page navigation. */
const NAV_ORDER: NavEntry[] = [
  { title: 'Getting Started/Introduction', category: 'Getting Started', label: 'Introduction', href: '?path=/docs/getting-started-introduction--docs' },
  { title: 'Getting Started/Usage guidelines', category: 'Getting Started', label: 'Usage guidelines', href: '?path=/docs/getting-started-usage-guidelines--docs' },
  { title: 'Getting Started/Themes', category: 'Getting Started', label: 'Themes', href: '?path=/story/getting-started-themes--gallery' },
  { title: 'Getting Started/Theme Builder', category: 'Getting Started', label: 'Theme Builder', href: '?path=/story/getting-started-theme-builder--builder' },
  { title: 'Getting Started/Migration guide', category: 'Getting Started', label: 'Migration guide', href: '?path=/docs/getting-started-migration-guide--docs' },
  { title: 'Foundations/Design tokens', category: 'Foundations', label: 'Design tokens', href: '?path=/docs/foundations-design-tokens--docs' },
  { title: 'Foundations/Icons', category: 'Foundations', label: 'Icons', href: '?path=/docs/foundations-icons--docs' },
  { title: 'Inputs & Actions/Button', category: 'Inputs & Actions', label: 'Button', href: '?path=/docs/inputs-actions-button--docs' },
  { title: 'Inputs & Actions/Text & Forms', category: 'Inputs & Actions', label: 'Text & Forms', href: '?path=/docs/inputs-actions-text-forms--docs' },
  { title: 'Inputs & Actions/Form', category: 'Inputs & Actions', label: 'Form', href: '?path=/docs/inputs-actions-form--docs' },
  { title: 'Inputs & Actions/TagInput', category: 'Inputs & Actions', label: 'TagInput', href: '?path=/docs/inputs-actions-taginput--docs' },
  { title: 'Inputs & Actions/ColorPicker', category: 'Inputs & Actions', label: 'ColorPicker', href: '?path=/docs/inputs-actions-colorpicker--docs' },
  { title: 'Inputs & Actions/Date & Time Pickers', category: 'Inputs & Actions', label: 'Date & Time Pickers', href: '?path=/docs/inputs-actions-date-time-pickers--docs' },
  { title: 'Inputs & Actions/FileUpload', category: 'Inputs & Actions', label: 'FileUpload', href: '?path=/docs/inputs-actions-fileupload--docs' },
  { title: 'Inputs & Actions/PinInput', category: 'Inputs & Actions', label: 'PinInput', href: '?path=/docs/inputs-actions-pininput--docs' },
  { title: 'Inputs & Actions/Rating', category: 'Inputs & Actions', label: 'Rating', href: '?path=/docs/inputs-actions-rating--docs' },
  { title: 'Inputs & Actions/CheckboxCard & RadioCard', category: 'Inputs & Actions', label: 'CheckboxCard & RadioCard', href: '?path=/docs/inputs-actions-checkboxcard-radiocard--docs' },
  { title: 'Inputs & Actions/Editable', category: 'Inputs & Actions', label: 'Editable', href: '?path=/docs/inputs-actions-editable--docs' },
  { title: 'Inputs & Actions/SegmentedControl', category: 'Inputs & Actions', label: 'SegmentedControl', href: '?path=/docs/inputs-actions-segmentedcontrol--docs' },
  { title: 'Data Display/DataTable', category: 'Data Display', label: 'DataTable', href: '?path=/docs/data-display-datatable--docs' },
  { title: 'Data Display/SortableList', category: 'Data Display', label: 'SortableList', href: '?path=/docs/data-display-sortablelist--docs' },
  { title: 'Data Display/Charts', category: 'Data Display', label: 'Charts', href: '?path=/docs/data-display-charts--docs' },
  { title: 'Data Display/LineChart', category: 'Data Display', label: 'LineChart', href: '?path=/docs/data-display-linechart--docs' },
  { title: 'Data Display/BarChart', category: 'Data Display', label: 'BarChart', href: '?path=/docs/data-display-barchart--docs' },
  { title: 'Data Display/SegmentedBar', category: 'Data Display', label: 'SegmentedBar', href: '?path=/docs/data-display-segmentedbar--docs' },
  { title: 'Data Display/CodeBlock', category: 'Data Display', label: 'CodeBlock', href: '?path=/docs/data-display-codeblock--docs' },
  { title: 'Data Display/Carousel', category: 'Data Display', label: 'Carousel', href: '?path=/docs/data-display-carousel--docs' },
  { title: 'Data Display/Image', category: 'Data Display', label: 'Image', href: '?path=/docs/data-display-image--docs' },
  { title: 'Data Display/Tables & Cards', category: 'Data Display', label: 'Tables & Cards', href: '?path=/docs/data-display-tables-cards--docs' },
  { title: 'Data Display/DescriptionList', category: 'Data Display', label: 'DescriptionList', href: '?path=/docs/data-display-descriptionlist--docs' },
  { title: 'Data Display/Stat', category: 'Data Display', label: 'Stat', href: '?path=/docs/data-display-stat--docs' },
  { title: 'Data Display/Timeline', category: 'Data Display', label: 'Timeline', href: '?path=/docs/data-display-timeline--docs' },
  { title: 'Data Display/TreeView', category: 'Data Display', label: 'TreeView', href: '?path=/docs/data-display-treeview--docs' },
  { title: 'Feedback/Banner', category: 'Feedback', label: 'Banner', href: '?path=/docs/feedback-banner--docs' },
  { title: 'Feedback/Alerts & Toasts', category: 'Feedback', label: 'Alerts & Toasts', href: '?path=/docs/feedback-alerts-toasts--docs' },
  { title: 'Navigation & Layout/Resizable', category: 'Navigation & Layout', label: 'Resizable', href: '?path=/docs/navigation-layout-resizable--docs' },
  { title: 'Navigation & Layout/Sidebar', category: 'Navigation & Layout', label: 'Sidebar', href: '?path=/docs/navigation-layout-sidebar--docs' },
  { title: 'Navigation & Layout/Stepper', category: 'Navigation & Layout', label: 'Stepper', href: '?path=/docs/navigation-layout-stepper--docs' },
  { title: 'Navigation & Layout/Menus', category: 'Navigation & Layout', label: 'Menus', href: '?path=/docs/navigation-layout-menus--docs' },
  { title: 'Navigation & Layout/NavigationMenu', category: 'Navigation & Layout', label: 'NavigationMenu', href: '?path=/docs/navigation-layout-navigationmenu--docs' },
  { title: 'Navigation & Layout/Tabs & Pagination', category: 'Navigation & Layout', label: 'Tabs & Pagination', href: '?path=/docs/navigation-layout-tabs-pagination--docs' },
  { title: 'Navigation & Layout/Collapsible', category: 'Navigation & Layout', label: 'Collapsible', href: '?path=/docs/navigation-layout-collapsible--docs' },
  { title: 'Navigation & Layout/AspectRatio', category: 'Navigation & Layout', label: 'AspectRatio', href: '?path=/docs/navigation-layout-aspectratio--docs' },
  { title: 'Overlays & Utilities/CommandPalette', category: 'Overlays & Utilities', label: 'CommandPalette', href: '?path=/docs/overlays-utilities-commandpalette--docs' },
  { title: 'Overlays & Utilities/Dialogs & Drawers', category: 'Overlays & Utilities', label: 'Dialogs & Drawers', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
  { title: 'Overlays & Utilities/HoverCard', category: 'Overlays & Utilities', label: 'HoverCard', href: '?path=/docs/overlays-utilities-hovercard--docs' },
  { title: 'Overlays & Utilities/Kbd & ScrollArea', category: 'Overlays & Utilities', label: 'Kbd & ScrollArea', href: '?path=/docs/overlays-utilities-kbd-scrollarea--docs' },
  { title: 'Overlays & Utilities/Hooks', category: 'Overlays & Utilities', label: 'Hooks', href: '?path=/docs/overlays-utilities-hooks--docs' },
  { title: 'Templates/App Shell', category: 'Templates', label: 'App Shell', href: '?path=/story/templates-app-shell--dashboard' },
  { title: 'Templates/Settings Page', category: 'Templates', label: 'Settings Page', href: '?path=/story/templates-settings-page--settings-page' },
  { title: 'Templates/Authentication', category: 'Templates', label: 'Authentication', href: '?path=/story/templates-authentication--authentication-flow' },
  { title: 'Templates/Pricing & Billing', category: 'Templates', label: 'Pricing & Billing', href: '?path=/story/templates-pricing-billing--pricing-and-billing' },
];

export function getAdjacentPages(currentTitle: string): { prev?: NavEntry; next?: NavEntry } {
  const idx = NAV_ORDER.findIndex((item) => item.title === currentTitle);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? NAV_ORDER[idx - 1] : undefined,
    next: idx < NAV_ORDER.length - 1 ? NAV_ORDER[idx + 1] : undefined,
  };
}

export const componentRegistry: Record<string, ComponentDocMeta> = {
  'Foundations/Design tokens': {
    packageName: '@chenho1998/tokens',
    since: 'v0.1',
    sourcePath: 'packages/tokens/src/tokens.json',
    cssPath: 'packages/ui/src/styles/themes.css',
    imports: ['tokens', 'STEPS', 'createTheme', 'withScaling'],
    summary: 'OKLCH colour scales, build-verified WCAG AA semantic roles, layered dark surfaces, density scaling, typography, spacing, radius and elevation tokens.',
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Primary brand action & active highlight' },
      { name: '--ui-color-surface-raised', kind: 'color', role: 'Card & table surface (elevated in dark mode)' },
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Dialog, popover, menu & toast surface' },
      { name: '--ui-color-border-input', kind: 'color', role: '3:1 input, checkbox & switch outline' },
      { name: '--ui-color-focus-halo', kind: 'color', role: 'Soft field focus halo' },
    ],
    themeSnippet: `const acme = createTheme({\n  brand: '#7c3aed',\n  tokens: { radius: { md: '8px' } },\n  scaling: 0.9,\n});`,
  },

  'Foundations/Icons': {
    packageName: '@chenho1998/icons',
    since: 'v0.3',
    sourcePath: 'packages/icons/src/index.tsx',
    imports: ['SearchIcon', 'CheckIcon', 'PlusIcon', 'createIcon'],
    summary: '40 tree-shakeable 24px stroke SVG icons in a zero-dependency standalone package, plus createIcon() for custom icons.',
    tokens: [
      { name: '--ui-icon-sm', kind: 'size', role: 'Small icon dimension (16px)' },
      { name: '--ui-icon-md', kind: 'size', role: 'Default medium icon dimension (20px)' },
      { name: '--ui-icon-lg', kind: 'size', role: 'Large icon dimension (24px)' },
    ],
  },

  'Inputs & Actions/Button': {
    packageName: '@chenho1998/ui',
    since: 'v0.1',
    sourcePath: 'packages/ui/src/actions/index.tsx',
    cssPath: 'packages/ui/src/actions/actions.css',
    imports: ['Button', 'IconButton', 'CopyButton', 'SplitButton', 'ButtonGroup', 'Link'],
    summary: 'Triggers actions, clipboard copies, split-menu workflows and navigation with four visual weights, three semantic tones and loading states.',
    keyboard: [
      { keys: ['Tab'], action: 'Move focus to the button' },
      { keys: ['Enter'], action: 'Activate the button or link' },
      { keys: ['Space'], action: 'Activate the button (ignored while loading or disabled)' },
    ],
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Solid accent button fill' },
      { name: '--ui-color-text-on-accent', kind: 'color', role: 'High-contrast label on solid fills' },
      { name: '--ui-color-danger', kind: 'color', role: 'Destructive action fill & outline' },
      { name: '--ui-button-radius', kind: 'radius', role: 'Button corner radius override (defaults to --ui-radius-md)' },
      { name: '--ui-control-md', kind: 'size', role: 'Default medium control height' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Keyboard focus-visible outline' },
    ],
    themeSnippet: `createTheme({ components: { 'button-radius': '999px' } })`,
  },

  'Inputs & Actions/Text & Forms': {
    packageName: '@chenho1998/ui',
    since: 'v0.1',
    sourcePath: 'packages/ui/src/forms/index.tsx',
    cssPath: 'packages/ui/src/forms/forms.css',
    imports: ['Field', 'Fieldset', 'TextField', 'PasswordField', 'Textarea', 'Select', 'Combobox', 'NumberField', 'Checkbox', 'RadioGroup', 'Switch', 'Slider'],
    summary: 'Accessible form primitives wired with Field/Fieldset labels, hints, inline errors, password visibility & strength scoring, creatable Combobox and native form submission.',
    keyboard: [
      { keys: ['↑', '↓'], action: 'Navigate Select/Combobox options or step NumberField' },
      { keys: ['Space'], action: 'Toggle Checkbox, Switch, or open Select' },
      { keys: ['Backspace'], action: 'Remove last selected chip in multi-select Combobox' },
    ],
    tokens: [
      { name: '--ui-color-surface', kind: 'color', role: 'Input background fill' },
      { name: '--ui-color-border-input', kind: 'color', role: 'Input, checkbox and switch outline (3:1 on every surface)' },
      { name: '--ui-color-focus-halo', kind: 'color', role: 'Soft halo around the focused field' },
      { name: '--ui-color-accent', kind: 'color', role: 'Checked state & slider track fill' },
      { name: '--ui-color-danger-text', kind: 'color', role: 'Inline validation error text & border' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Input & control corner radius' },
      { name: '--ui-control-md', kind: 'size', role: 'Standard 40px control height' },
    ],
  },

  'Inputs & Actions/TagInput': {
    packageName: '@chenho1998/ui',
    since: 'v0.4',
    sourcePath: 'packages/ui/src/forms/inputs.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['TagInput'],
    summary: 'Multi-value keyword, topic or email chip input with delimiter commit, paste splitting, duplicate prevention, maxTags cap and native form submission.',
    keyboard: [
      { keys: ['Enter', ','], action: 'Commit the typed text as a new tag' },
      { keys: ['Backspace'], action: 'Remove the last tag when the text input is empty' },
      { keys: ['⌘', 'V'], action: 'Paste a comma- or newline-delimited list into individual tags' },
    ],
    tokens: [
      { name: '--ui-color-surface', kind: 'color', role: 'Tag input container fill' },
      { name: '--ui-color-border-input', kind: 'color', role: '3:1 field outline' },
      { name: '--ui-color-focus-halo', kind: 'color', role: 'Focused field halo' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Committed tag chip fill' },
    ],
  },

  'Inputs & Actions/ColorPicker': {
    packageName: '@chenho1998/ui',
    since: 'v0.3',
    sourcePath: 'packages/ui/src/forms/ColorPicker.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['ColorPicker'],
    summary: 'Accessible hex colour picker with a 2D saturation/brightness area, hue slider, preset swatches and keyboard controls.',
    keyboard: [
      { keys: ['←', '→', '↑', '↓'], action: 'Nudge saturation & brightness in the 2D plane' },
      { keys: ['Shift', 'Arrow'], action: 'Move 10% increments in the colour plane' },
      { keys: ['Esc'], action: 'Close the colour popover and return focus to trigger' },
    ],
    tokens: [
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Floating colour popover surface' },
      { name: '--ui-color-border-input', kind: 'color', role: 'Hex field & trigger outline' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Thumb & swatch focus ring' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Trigger & swatch radius' },
      { name: '--ui-shadow-md', kind: 'shadow', role: 'Floating popover elevation' },
    ],
  },

  'Inputs & Actions/Date & Time Pickers': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/forms/pickers.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['DatePicker', 'DateRangePicker', 'TimePicker', 'Calendar'],
    summary: 'Locale-aware calendar, range and time pickers with controlled open state and disabled-date predicates.',
    keyboard: [
      { keys: ['←', '→', '↑', '↓'], action: 'Move focus by day or week inside the Calendar grid' },
      { keys: ['PageUp', 'PageDown'], action: 'Navigate to previous or next month' },
      { keys: ['Enter'], action: 'Select the focused date or range endpoint' },
    ],
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Selected date & range endpoints' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'In-range day highlight' },
      { name: '--ui-color-border-input', kind: 'color', role: 'Picker trigger outline' },
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Calendar popover surface' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Day cell & popover radius' },
    ],
  },

  'Inputs & Actions/FileUpload': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/forms/inputs.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['FileUpload'],
    summary: 'Drag-and-drop and click-to-browse file uploader with size/type validation and removable file list.',
    keyboard: [
      { keys: ['Enter', 'Space'], action: 'Open the system file chooser from the dropzone' },
      { keys: ['Tab'], action: 'Navigate to remove buttons for uploaded files' },
    ],
    tokens: [
      { name: '--ui-color-surface-subtle', kind: 'color', role: 'Dropzone idle background' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Active drag-over surface' },
      { name: '--ui-color-border-strong', kind: 'color', role: 'Dashed dropzone border' },
      { name: '--ui-radius-lg', kind: 'radius', role: 'Dropzone container radius' },
    ],
  },

  'Inputs & Actions/PinInput': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/forms/inputs.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['PinInput'],
    summary: 'One-time code input supporting auto-advance, paste splitting, backspace navigation and optional masking.',
    keyboard: [
      { keys: ['0-9'], action: 'Enter digit and automatically advance to next cell' },
      { keys: ['Backspace'], action: 'Clear current cell or step back to previous cell' },
      { keys: ['⌘', 'V'], action: 'Paste a full code across all cells automatically' },
    ],
    tokens: [
      { name: '--ui-color-surface', kind: 'color', role: 'Digit cell fill' },
      { name: '--ui-color-border-input', kind: 'color', role: 'Cell outline' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Active digit focus ring' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Cell corner radius' },
    ],
  },

  'Inputs & Actions/CheckboxCard & RadioCard': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/forms/ChoiceCard.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['CheckboxCard', 'CheckboxCardGroup', 'RadioCard', 'RadioCardGroup'],
    summary: 'Large selectable cards for plans and settings: the whole card is the label of a real checkbox or radio, named by its title, with the price and description read after it.',
    keyboard: [
      { keys: ['Tab'], action: 'Move to a checkbox card, or into a radio card group' },
      { keys: ['Space'], action: 'Check or uncheck the focused checkbox card' },
      { keys: ['←', '→', '↑', '↓'], action: 'In a radio card group, move to and select the next card (left and right reversed in RTL)' },
    ],
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Checked card border and ring' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Checked card tint' },
      { name: '--ui-color-border', kind: 'color', role: 'Card border' },
      { name: '--ui-radius-lg', kind: 'radius', role: 'Card corner radius' },
      { name: '--ui-choice-card-min', kind: 'size', role: 'Narrowest card before the grid wraps (default 14rem)' },
    ],
  },

  'Inputs & Actions/Editable': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/forms/Editable.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['Editable'],
    summary: 'Inline text that turns into a field when clicked: Enter saves, Escape cancels, clicking away saves. Takes the surrounding font, so it can sit in a heading; optional validation, multiline and Save/Cancel buttons.',
    keyboard: [
      { keys: ['Enter', 'Space'], action: 'On the text: start editing, with the text selected' },
      { keys: ['Enter'], action: 'Save (Shift+Enter adds a line when multiline)' },
      { keys: ['Escape'], action: 'Cancel and go back to the text' },
    ],
    tokens: [
      { name: '--ui-color-surface-muted', kind: 'color', role: 'Text background on hover' },
      { name: '--ui-color-accent', kind: 'color', role: 'Field border and ring while editing' },
      { name: '--ui-color-danger', kind: 'color', role: 'Field border when the text is invalid' },
      { name: '--ui-radius-sm', kind: 'radius', role: 'Text and field corner radius' },
    ],
  },

  'Inputs & Actions/Rating': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/forms/inputs.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['Rating'],
    summary: 'Keyboard-navigable star rating radio group with hover preview, read-only mode and optional allowClear.',
    keyboard: [
      { keys: ['←', '→'], action: 'Decrease or increase star rating' },
      { keys: ['Home', 'End'], action: 'Jump to minimum or maximum rating' },
    ],
    tokens: [
      { name: '--ui-color-warning', kind: 'color', role: 'Filled star highlight' },
      { name: '--ui-color-border-strong', kind: 'color', role: 'Unfilled star stroke' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Focus ring around active star' },
    ],
  },

  'Inputs & Actions/SegmentedControl': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/forms/inputs.tsx',
    cssPath: 'packages/ui/src/forms/more.css',
    imports: ['SegmentedControl', 'ToggleGroup'],
    summary: 'Compact single-selection view switcher and multi/single toggle button group.',
    keyboard: [
      { keys: ['←', '→'], action: 'Move selection between segments' },
      { keys: ['Space', 'Enter'], action: 'Toggle focused item in ToggleGroup' },
    ],
    tokens: [
      { name: '--ui-color-surface-muted', kind: 'color', role: 'Segmented track background' },
      { name: '--ui-color-surface', kind: 'color', role: 'Active segment surface' },
      { name: '--ui-shadow-xs', kind: 'shadow', role: 'Active segment lift' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Track & thumb radius' },
    ],
  },

  'Data Display/DataTable': {
    packageName: '@chenho1998/ui',
    since: 'v0.3',
    sourcePath: 'packages/ui/src/data/DataTable.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['DataTable'],
    summary: 'Full-featured data grid built on Table and Pagination with live search, column sorting, row selection, bulk actions, a column menu, resizable and pinned columns, expandable rows and virtualised rows for large data.',
    keyboard: [
      { keys: ['Tab'], action: 'Move between search input, Columns menu, sortable headers, resize handles, checkboxes, expand buttons and pager' },
      { keys: ['Enter', 'Space'], action: 'Toggle column sort direction, select the focused row or open its details' },
      { keys: ['ArrowLeft', 'ArrowRight'], action: 'On a resize handle, narrow or widen the column by 10px (Shift for 50px)' },
      { keys: ['ArrowUp', 'ArrowDown'], action: 'In a virtualised table (focused), scroll the rows' },
    ],
    tokens: [
      { name: '--ui-color-surface-raised', kind: 'color', role: 'Table body background' },
      { name: '--ui-color-surface-subtle', kind: 'color', role: 'Header & bulk-action bar fill' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Selected row tint' },
      { name: '--ui-color-border', kind: 'color', role: 'Row & frame divider lines' },
      { name: '--ui-radius-lg', kind: 'radius', role: 'Outer table container radius' },
      { name: '--ui-table-max-height', kind: 'size', role: 'Scroll box height for sticky-header and virtualised tables (default 480px)' },
    ],
  },

  'Data Display/SortableList': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/data/SortableList.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['SortableList'],
    summary: 'A list the user reorders by dragging a handle or with the keyboard, announcing each step to screen readers; onReorder fires once per drop.',
    keyboard: [
      { keys: ['Space', 'Enter'], action: 'On a handle: pick the item up, or drop it' },
      { keys: ['↑', '↓'], action: 'Move the picked-up item one place' },
      { keys: ['Home', 'End'], action: 'Move the picked-up item to the start or end' },
      { keys: ['Escape'], action: 'Put the item back where it was (so does leaving the list)' },
    ],
    tokens: [
      { name: '--ui-color-surface-raised', kind: 'color', role: 'Row background' },
      { name: '--ui-color-border', kind: 'color', role: 'Row border' },
      { name: '--ui-color-accent', kind: 'color', role: 'Border of the row being moved' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Pressed handle while an item is picked up' },
      { name: '--ui-shadow-md', kind: 'shadow', role: 'Lift of the row being moved' },
    ],
  },

  'Data Display/Charts': {
    packageName: '@chenho1998/ui',
    since: 'v0.4',
    sourcePath: 'packages/ui/src/data/Charts.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['Sparkline', 'ProgressCircle', 'BarList'],
    summary: 'Zero-dependency SVG Sparkline trend charts, determinate/indeterminate ProgressCircle rings and ranked BarList breakdowns driven by semantic --ui-color-* tokens.',
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Default trend line, fill & progress arc' },
      { name: '--ui-color-success', kind: 'color', role: 'Positive KPI sparkline & completion ring' },
      { name: '--ui-color-surface-muted', kind: 'color', role: 'Unfilled ring track stroke' },
    ],
  },

  'Data Display/CodeBlock': {
    packageName: '@chenho1998/ui',
    since: 'v0.4',
    sourcePath: 'packages/ui/src/data/CodeBlock.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['CodeBlock', 'Code', 'CopyButton'],
    summary: 'Multi-line source & terminal frame with dark or theme-adaptive surfaces, line numbers, highlighted lines, inline Code tokens and 1-click CopyButton.',
    keyboard: [
      { keys: ['Tab'], action: 'Focus the Copy button or custom header actions' },
      { keys: ['Enter', 'Space'], action: 'Copy the source snippet to clipboard with live confirmation' },
    ],
    tokens: [
      { name: '--ui-color-surface-raised', kind: 'color', role: 'Surface-mode code card background' },
      { name: '--ui-color-surface-subtle', kind: 'color', role: 'Header bar & inline Code background' },
      { name: '--ui-color-border', kind: 'color', role: 'Frame & header hairline border' },
      { name: '--ui-radius-lg', kind: 'radius', role: 'CodeBlock corner radius' },
    ],
  },

  'Data Display/Carousel': {
    packageName: '@chenho1998/ui',
    since: 'v0.3',
    sourcePath: 'packages/ui/src/data/Carousel.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['Carousel'],
    summary: 'Accessible slideshow with unified footer controls, dot indicators, arrow keys, swipe gestures and reduced-motion-safe auto-play.',
    keyboard: [
      { keys: ['←', '→'], action: 'Navigate to previous or next slide when carousel has focus' },
      { keys: ['Home', 'End'], action: 'Jump directly to first or last slide' },
    ],
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Active slide indicator pill' },
      { name: '--ui-color-surface', kind: 'color', role: 'Previous / Next control fill' },
      { name: '--ui-color-border', kind: 'color', role: 'Control button border' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Keyboard focus outline' },
    ],
  },

  'Data Display/Image': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/data/Image.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['Image'],
    summary: 'A picture in a frame that holds its space while it loads, shows a skeleton until the picture fades in, and falls back to fallbackSrc and then an icon (or your own content) if it fails. Screen readers hear the alt text either way.',
    tokens: [
      { name: '--ui-color-surface-muted', kind: 'color', role: 'Skeleton and fallback fill' },
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Fallback icon and text' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Default corner rounding (radius prop picks another step)' },
    ],
  },

  'Data Display/Tables & Cards': {
    packageName: '@chenho1998/ui',
    since: 'v0.1',
    sourcePath: 'packages/ui/src/data/index.tsx',
    cssPath: 'packages/ui/src/data/data.css',
    imports: ['Table', 'Card', 'Badge', 'Tag', 'Avatar', 'AvatarGroup', 'Accordion', 'EmptyState', 'Blockquote'],
    summary: 'Core data presentation primitives: sortable Table, multi-surface Card, semantic Badges, removable Tags, name-coloured Avatars with presence dots, AvatarGroup, Blockquote and Accordion.',
    keyboard: [
      { keys: ['↑', '↓'], action: 'Move between Accordion triggers' },
      { keys: ['Enter', 'Space'], action: 'Expand/collapse Accordion item or trigger interactive Table row' },
    ],
    tokens: [
      { name: '--ui-color-surface-raised', kind: 'color', role: 'Card & table surface (one step lighter than the page in dark mode)' },
      { name: '--ui-card-radius', kind: 'radius', role: 'Card corner radius override (defaults to --ui-radius-lg)' },
      { name: '--ui-color-border', kind: 'color', role: 'Card & row borders' },
      { name: '--ui-shadow-md', kind: 'shadow', role: 'Elevated card shadow' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Subtle badge & tag fill' },
    ],
    themeSnippet: `createTheme({ components: { 'card-radius': '16px' } })`,
  },

  'Data Display/DescriptionList': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/data/more.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['DescriptionList'],
    summary: 'Structured key-value metadata grid built on semantic <dl>, <dt> and <dd> elements.',
    tokens: [
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Term label colour' },
      { name: '--ui-color-text-primary', kind: 'color', role: 'Definition value colour' },
      { name: '--ui-color-border', kind: 'color', role: 'Row separator rule' },
    ],
  },

  'Data Display/Stat': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/data/more.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['Stat'],
    summary: 'KPI metric readout with responsive typography, optional icon and positive/negative trend delta indicators.',
    tokens: [
      { name: '--ui-color-text-primary', kind: 'color', role: 'Primary KPI figure' },
      { name: '--ui-color-success-text', kind: 'color', role: 'Positive trend delta' },
      { name: '--ui-color-danger-text', kind: 'color', role: 'Negative trend delta' },
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Label & comparison period' },
    ],
  },

  'Data Display/Timeline': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/data/more.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['Timeline'],
    summary: 'Chronological vertical event feed with semantic tone markers, custom icons and timestamps.',
    tokens: [
      { name: '--ui-color-border-strong', kind: 'color', role: 'Vertical connector rail' },
      { name: '--ui-color-accent', kind: 'color', role: 'Accent milestone node' },
      { name: '--ui-color-success', kind: 'color', role: 'Success milestone node' },
    ],
  },

  'Data Display/TreeView': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/data/more.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['TreeView'],
    summary: 'Hierarchical tree with full WAI-ARIA keyboard support (Arrow keys, Home/End, * expand-all and type-ahead search).',
    keyboard: [
      { keys: ['↑', '↓'], action: 'Move focus between visible tree nodes' },
      { keys: ['→', '←'], action: 'Expand/enter branch or collapse/move to parent' },
      { keys: ['*'], action: 'Expand all sibling branches at the current level' },
      { keys: ['A-Z'], action: 'Type-ahead focus jump to matching node label' },
    ],
    tokens: [
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Selected tree row highlight' },
      { name: '--ui-color-accent-text', kind: 'color', role: 'Selected row label' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Active focus outline' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Row hover & selection radius' },
    ],
  },

  'Feedback/Banner': {
    packageName: '@chenho1998/ui',
    since: 'v0.3',
    sourcePath: 'packages/ui/src/feedback/Banner.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['Banner'],
    summary: 'Full-width announcement strip for workspace-wide alerts in subtle or solid emphasis, with optional sticky positioning and dismiss.',
    keyboard: [
      { keys: ['Tab'], action: 'Focus the banner action button or dismiss button' },
      { keys: ['Enter', 'Space'], action: 'Activate action or dismiss the banner' },
    ],
    tokens: [
      { name: '--ui-color-info-subtle', kind: 'color', role: 'Subtle info banner fill' },
      { name: '--ui-color-accent', kind: 'color', role: 'Solid accent banner fill' },
      { name: '--ui-color-danger', kind: 'color', role: 'Solid danger banner fill' },
      { name: '--ui-color-success', kind: 'color', role: 'Solid success banner fill' },
    ],
  },

  'Feedback/Alerts & Toasts': {
    packageName: '@chenho1998/ui',
    since: 'v0.1',
    sourcePath: 'packages/ui/src/feedback/index.tsx',
    cssPath: 'packages/ui/src/feedback/feedback.css',
    imports: ['Alert', 'Toaster', 'toast', 'Progress', 'Meter', 'Spinner', 'Skeleton'],
    summary: 'Inline Alerts (soft, outline and accent variants), imperative toast notifications (including toast.promise), Progress bars, threshold-aware Meter gauges, Spinners and Skeletons.',
    tokens: [
      { name: '--ui-color-info-subtle', kind: 'color', role: 'Info alert background' },
      { name: '--ui-color-success-subtle', kind: 'color', role: 'Success alert background' },
      { name: '--ui-color-warning-subtle', kind: 'color', role: 'Warning alert background' },
      { name: '--ui-color-danger-subtle', kind: 'color', role: 'Danger alert background' },
      { name: '--ui-color-accent', kind: 'color', role: 'Progress indicator fill' },
    ],
  },

  'Navigation & Layout/Resizable': {
    packageName: '@chenho1998/ui',
    since: 'v0.3',
    sourcePath: 'packages/ui/src/layout/Resizable.tsx',
    cssPath: 'packages/ui/src/styles/extra.css',
    imports: ['Resizable'],
    summary: 'Nested horizontal and vertical split-pane layouts with pointer dragging and WAI-ARIA window-splitter keyboard controls.',
    keyboard: [
      { keys: ['←', '→', '↑', '↓'], action: 'Resize adjacent panes by 2% increments' },
      { keys: ['Shift', 'Arrow'], action: 'Resize panes rapidly by 10% increments' },
      { keys: ['Home', 'End'], action: 'Collapse pane to minimum or expand to maximum size' },
      { keys: ['Enter'], action: 'Reset panes back to defaultSizes (or double-click handle)' },
    ],
    tokens: [
      { name: '--ui-color-surface-subtle', kind: 'color', role: 'Split handle track fill' },
      { name: '--ui-color-border-strong', kind: 'color', role: 'Centered grip pill indicator' },
      { name: '--ui-color-accent', kind: 'color', role: 'Active drag / hover grip highlight' },
      { name: '--ui-color-focus-ring', kind: 'color', role: 'Keyboard focus outline' },
    ],
  },

  'Navigation & Layout/Sidebar': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/navigation/Sidebar.tsx',
    cssPath: 'packages/ui/src/navigation/more.css',
    imports: ['Sidebar', 'useSidebar'],
    summary: 'Collapsible application navigation rail supporting grouped links, nested submenus, badge counters and Drawer pairing on mobile.',
    keyboard: [
      { keys: ['Tab'], action: 'Navigate through Sidebar items, submenus and toggle button' },
      { keys: ['Enter', 'Space'], action: 'Activate route or expand/collapse Sidebar.Submenu' },
    ],
    tokens: [
      { name: '--ui-sidebar-width', kind: 'size', role: 'Expanded sidebar width (248px)' },
      { name: '--ui-sidebar-collapsed-width', kind: 'size', role: 'Icon-only collapsed width (64px)' },
      { name: '--ui-color-surface-subtle', kind: 'color', role: 'Sidebar rail background' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Active navigation item highlight' },
    ],
    themeSnippet: `createTheme({ components: { 'sidebar-width': '272px' } })`,
  },

  'Navigation & Layout/Stepper': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/navigation/Stepper.tsx',
    cssPath: 'packages/ui/src/navigation/more.css',
    imports: ['Stepper'],
    summary: 'Horizontal and vertical multi-step progress indicator with optional interactive step selection and custom icons.',
    keyboard: [
      { keys: ['Tab'], action: 'Focus completed or clickable steps when onStepClick is provided' },
      { keys: ['Enter', 'Space'], action: 'Jump to the focused step' },
    ],
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Completed & active step badge' },
      { name: '--ui-color-border', kind: 'color', role: 'Pending connector line' },
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Step subtitle description' },
    ],
  },

  'Navigation & Layout/Menus': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/overlays/menus.tsx',
    cssPath: 'packages/ui/src/overlays/more.css',
    imports: ['Menubar', 'ContextMenu'],
    summary: 'Desktop-style top Menubar and right-click ContextMenu built on Radix menu primitives with keyboard shortcuts.',
    keyboard: [
      { keys: ['←', '→'], action: 'Switch between top-level menus or open/close submenus' },
      { keys: ['↑', '↓'], action: 'Move focus across menu items' },
      { keys: ['Shift', 'F10'], action: 'Open ContextMenu on the focused target' },
      { keys: ['Esc'], action: 'Dismiss open menu and restore focus' },
    ],
    tokens: [
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Menu surface fill' },
      { name: '--ui-color-border', kind: 'color', role: 'Menu border & separators' },
      { name: '--ui-shadow-md', kind: 'shadow', role: 'Floating menu elevation' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Menu & item corner radius' },
    ],
  },

  'Navigation & Layout/Tabs & Pagination': {
    packageName: '@chenho1998/ui',
    since: 'v0.1',
    sourcePath: 'packages/ui/src/navigation/index.tsx',
    cssPath: 'packages/ui/src/navigation/navigation.css',
    imports: ['Tabs', 'Breadcrumbs', 'Pagination'],
    summary: 'Line and pill Tabs (horizontal, vertical, fullWidth, icons & counter badges), semantic Breadcrumbs trail, and Pagination with item-range summaries, page-size selector and compact mobile mode.',
    keyboard: [
      { keys: ['←', '→'], action: 'Move between tab triggers in Tabs.List' },
      { keys: ['Home', 'End'], action: 'Jump to first or last enabled tab' },
    ],
    tokens: [
      { name: '--ui-color-accent', kind: 'color', role: 'Active tab indicator & current page pill' },
      { name: '--ui-color-surface-muted', kind: 'color', role: 'Pill tabs track fill' },
      { name: '--ui-color-border', kind: 'color', role: 'Line tabs baseline divider' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Pagination & pill tab radius' },
    ],
  },

  'Navigation & Layout/Collapsible': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/data/Collapsible.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['Collapsible'],
    summary: 'Single disclosure section for progressively revealing secondary form controls or advanced settings.',
    keyboard: [
      { keys: ['Enter', 'Space'], action: 'Toggle open or collapsed state' },
    ],
    tokens: [
      { name: '--ui-color-surface', kind: 'color', role: 'Disclosure panel surface' },
      { name: '--ui-color-border', kind: 'color', role: 'Disclosure border' },
      { name: '--ui-radius-md', kind: 'radius', role: 'Trigger & container radius' },
    ],
  },

  'Overlays & Utilities/CommandPalette': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/overlays/more.tsx',
    cssPath: 'packages/ui/src/overlays/more.css',
    imports: ['CommandPalette'],
    summary: '⌘K / Ctrl+K quick-action launcher with grouped fuzzy search, keyword matching and keyboard navigation.',
    keyboard: [
      { keys: ['⌘', 'K'], action: 'Toggle the command palette from anywhere (Ctrl+K on Windows/Linux)' },
      { keys: ['↑', '↓'], action: 'Highlight previous or next matching command' },
      { keys: ['Enter'], action: 'Execute the highlighted command' },
      { keys: ['Esc'], action: 'Close palette and return focus' },
    ],
    tokens: [
      { name: '--ui-color-overlay', kind: 'color', role: 'Backdrop scrim colour' },
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Palette modal background' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Highlighted command row' },
      { name: '--ui-shadow-lg', kind: 'shadow', role: 'Modal elevation' },
    ],
  },

  'Overlays & Utilities/Dialogs & Drawers': {
    packageName: '@chenho1998/ui',
    since: 'v0.1',
    sourcePath: 'packages/ui/src/overlays/index.tsx',
    cssPath: 'packages/ui/src/overlays/overlays.css',
    imports: ['Dialog', 'AlertDialog', 'Drawer', 'Popover', 'Tooltip', 'DropdownMenu'],
    summary: 'Focus-trapped modals, destructive confirmations, right/left/top/bottom Drawers & swipeable mobile Bottom Sheets, Popovers, Tooltips and DropdownMenus.',
    keyboard: [
      { keys: ['Tab', 'Shift+Tab'], action: 'Cycle focus safely inside modal Dialog / AlertDialog / Drawer' },
      { keys: ['Esc'], action: 'Dismiss Dialog, Drawer, Popover, Tooltip or DropdownMenu' },
    ],
    tokens: [
      { name: '--ui-color-overlay', kind: 'color', role: 'Modal & drawer backdrop scrim' },
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Overlay container surface' },
      { name: '--ui-radius-lg', kind: 'radius', role: 'Dialog & drawer corner radius' },
      { name: '--ui-shadow-lg', kind: 'shadow', role: 'Overlay elevation shadow' },
    ],
  },

  'Overlays & Utilities/HoverCard': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/overlays/more.tsx',
    cssPath: 'packages/ui/src/overlays/more.css',
    imports: ['HoverCard'],
    summary: 'Pointer preview card anchored to a trigger link for non-essential supplementary details.',
    tokens: [
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Floating card background' },
      { name: '--ui-color-border', kind: 'color', role: 'Card border' },
      { name: '--ui-shadow-md', kind: 'shadow', role: 'Card shadow' },
      { name: '--ui-radius-lg', kind: 'radius', role: 'Card corner radius' },
    ],
  },

  'Overlays & Utilities/Kbd & ScrollArea': {
    packageName: '@chenho1998/ui',
    since: 'v0.2',
    sourcePath: 'packages/ui/src/data/more.tsx',
    cssPath: 'packages/ui/src/data/more.css',
    imports: ['Kbd', 'ScrollArea'],
    summary: 'Keyboard keycap badge (<kbd>) and lightweight native custom-scrollbar ScrollArea.',
    tokens: [
      { name: '--ui-color-surface-subtle', kind: 'color', role: 'Keycap background' },
      { name: '--ui-color-border-strong', kind: 'color', role: 'Keycap edge & scrollbar thumb' },
      { name: '--ui-radius-sm', kind: 'radius', role: 'Keycap corner radius' },
    ],
  },

  'Data Display/LineChart': {
    packageName: '@chenho1998/ui/charts',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/charts/LineChart.tsx',
    cssPath: 'packages/ui/src/charts/charts.css',
    imports: ['LineChart', 'AreaChart'],
    summary: "Lines, soft-filled areas and stacked areas in SVG, with round axis ticks, a legend, a tooltip that reads every series at a point by pointer or keyboard, and a table view. Import the styles once with import '@chenho1998/ui/charts.css'.",
    keyboard: [
      { keys: ['Tab'], action: 'Focus the chart' },
      { keys: ['ArrowLeft', 'ArrowRight'], action: 'Read the previous or next point; every series at once' },
      { keys: ['Home', 'End'], action: 'Read the first or last point' },
      { keys: ['Escape'], action: 'Hide the tooltip' },
    ],
    tokens: [
      { name: '--ui-color-chart-1 … -8', kind: 'color', role: 'Series colours, assigned in a fixed order checked for colour-blind readers' },
      { name: '--ui-color-chart-grid', kind: 'color', role: 'Hairline grid' },
      { name: '--ui-color-chart-axis', kind: 'color', role: 'Baseline and crosshair' },
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Axis labels, legend and values (text never takes a series colour)' },
    ],
  },

  'Data Display/BarChart': {
    packageName: '@chenho1998/ui/charts',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/charts/BarChart.tsx',
    cssPath: 'packages/ui/src/charts/charts.css',
    imports: ['BarChart'],
    summary: "Columns or horizontal bars, side by side or stacked, with thin bars, rounded data ends, optional values at the bar ends, a tooltip per category and a table view. Import the styles once with import '@chenho1998/ui/charts.css'.",
    keyboard: [
      { keys: ['Tab'], action: 'Focus the chart' },
      { keys: ['ArrowLeft', 'ArrowRight'], action: 'Read the previous or next category (ArrowUp and ArrowDown too)' },
      { keys: ['Home', 'End'], action: 'Read the first or last point' },
      { keys: ['Escape'], action: 'Hide the tooltip' },
    ],
    tokens: [
      { name: '--ui-color-chart-1 … -8', kind: 'color', role: 'Series colours, assigned in a fixed order checked for colour-blind readers' },
      { name: '--ui-color-chart-grid', kind: 'color', role: 'Hairline grid' },
      { name: '--ui-color-chart-axis', kind: 'color', role: 'Baseline and crosshair' },
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Axis labels, legend and values (text never takes a series colour)' },
    ],
  },

  'Data Display/SegmentedBar': {
    packageName: '@chenho1998/ui/charts',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/charts/SegmentedBar.tsx',
    cssPath: 'packages/ui/src/charts/charts.css',
    imports: ['SegmentedBar'],
    summary: 'One whole split into parts (a quota by file type, a budget by team), tall with shares printed on the parts or thin beside figures; the library’s answer to a donut. Every part’s name, amount and share is in its accessible name and table.',
    keyboard: [
      { keys: ['Tab'], action: 'Focus the chart' },
      { keys: ['ArrowLeft', 'ArrowRight'], action: 'Read the previous or next part' },
      { keys: ['Home', 'End'], action: 'Read the first or last point' },
      { keys: ['Escape'], action: 'Hide the tooltip' },
    ],
    tokens: [
      { name: '--ui-color-chart-1 … -8', kind: 'color', role: 'Series colours, assigned in a fixed order checked for colour-blind readers' },
      { name: '--ui-color-chart-grid', kind: 'color', role: 'Hairline grid' },
      { name: '--ui-color-chart-axis', kind: 'color', role: 'Baseline and crosshair' },
      { name: '--ui-color-text-secondary', kind: 'color', role: 'Axis labels, legend and values (text never takes a series colour)' },
    ],
  },

  'Navigation & Layout/NavigationMenu': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/navigation/NavigationMenu.tsx',
    cssPath: 'packages/ui/src/navigation/more.css',
    imports: ['NavigationMenu'],
    summary: 'A site header with sections that open panels of links on hover or click, built on Radix Navigation Menu; links take an icon and a description, and work with router links through asChild.',
    keyboard: [
      { keys: ['Tab'], action: 'Move between sections and into an open panel' },
      { keys: ['ArrowLeft', 'ArrowRight'], action: 'Move between sections (reversed in right-to-left text)' },
      { keys: ['Enter', 'Space'], action: 'Open or close the focused section' },
      { keys: ['Escape'], action: 'Close the panel and return focus to its section' },
    ],
    tokens: [
      { name: '--ui-color-surface-overlay', kind: 'color', role: 'Panel background' },
      { name: '--ui-color-surface-muted', kind: 'color', role: 'Hovered or open section' },
      { name: '--ui-color-accent-subtle', kind: 'color', role: 'Hovered link in a panel' },
      { name: '--ui-color-accent-text', kind: 'color', role: 'Current page' },
    ],
  },

  'Navigation & Layout/AspectRatio': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/layout/index.tsx',
    cssPath: 'packages/ui/src/layout/layout.css',
    imports: ['AspectRatio'],
    summary: 'Keeps images, video, maps and iframes at a fixed width-to-height ratio; the media fills the box and is cropped to it.',
    tokens: [],
  },

  'Overlays & Utilities/Hooks': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/utils/hooks.ts',
    imports: ['useDisclosure', 'useMediaQuery', 'useClipboard', 'useDebouncedValue'],
    summary: 'Open/closed state that plugs into Dialog and Popover, live media queries with a server-rendering default, clipboard copy with success and error state, and debounced values.',
    tokens: [],
  },

  'Inputs & Actions/Form': {
    packageName: '@chenho1998/ui',
    since: 'v0.5',
    sourcePath: 'packages/ui/src/forms/Form.tsx',
    imports: ['Form', 'useForm'],
    summary: 'Form state, per-field or whole-form validation (sync or async), touched and dirty state, server errors and submit handling; focus moves to the first invalid field on submit.',
    keyboard: [{ keys: ['Enter'], action: 'Submit from a text field' }],
    tokens: [],
  },
};
