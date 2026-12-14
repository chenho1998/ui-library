import * as React from 'react';
import {
  Alert, Avatar, AvatarGroup, Badge, Banner, Button, Card, ChartIcon, CheckIcon, Code, CodeBlock, CopyButton, CopyIcon,
  EmptyState, ExternalLinkIcon, FolderIcon, Grid, Heading, HomeIcon, Meter, MoonIcon, SearchIcon, SegmentedControl,
  SettingsIcon, Sparkline, Stack, Stat, SunIcon, Switch, TagInput, Text, TextField, ThemeProvider, toast,
  type ColorScheme,
} from '@chenho1998/ui';
import * as UI from '@chenho1998/ui';
import * as Charts from '@chenho1998/ui/charts';
import * as Icons from '@chenho1998/icons';
import { navigateTop, useDocsGlobals } from './DocsChrome';
import { CURRENT_VERSION } from './componentRegistry';
import { resolveStorybookTheme } from './themeConfig';

function CodeGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

/** Lightweight TSX/Bash syntax highlighter (zero dependencies) for crisp dark code drawers. */
function highlightLine(line: string, lang: 'tsx' | 'bash' = 'tsx'): React.ReactNode[] {
  if (lang === 'bash') {
    if (line.trimStart().startsWith('#')) {
      return [<span key="c" style={{ color: '#64748b', fontStyle: 'italic' }}>{line}</span>];
    }
    const parts = line.split(/^(\s*(?:pnpm|npm|yarn)\b)/);
    return parts.map((p, i) =>
      i === 1 ? (
        <span key={i} style={{ color: '#7dd3fc', fontWeight: 600 }}>{p}</span>
      ) : (
        <span key={i} style={{ color: '#e2e8f0' }}>{p}</span>
      ),
    );
  }

  const tokenRe =
    /(\/\/.*$|'[^']*'|"[^"]*"|`[^`]*`|\b(?:import|export|from|const|let|return|function|true|false|null|undefined)\b|<\/?[A-Z][A-Za-z0-9.]*|<\/?[a-z][a-z0-9-]*|\b[a-zA-Z_][a-zA-Z0-9_-]*(?==))/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let idx = 0;
  for (const m of line.matchAll(tokenRe)) {
    const start = m.index ?? 0;
    if (start > last) out.push(<span key={idx++} style={{ color: '#cbd5e1' }}>{line.slice(last, start)}</span>);
    const tok = m[0];
    let color: string;
    let fontStyle: React.CSSProperties['fontStyle'];
    if (tok.startsWith('//')) {
      color = '#64748b';
      fontStyle = 'italic';
    } else if (tok.startsWith("'") || tok.startsWith('"') || tok.startsWith('`')) {
      color = '#86efac';
    } else if (tok.startsWith('<')) {
      color = '#7dd3fc';
    } else if (/^(import|export|from|const|let|return|function|true|false|null|undefined)$/.test(tok)) {
      color = '#f472b6';
    } else {
      color = '#c4b5fd';
    }
    out.push(<span key={idx++} style={{ color, fontStyle }}>{tok}</span>);
    last = start + tok.length;
  }
  if (last < line.length) out.push(<span key={idx} style={{ color: '#cbd5e1' }}>{line.slice(last)}</span>);
  return out.length ? out : [<span key="empty">&nbsp;</span>];
}

function SyntaxCodeBlock({ code, lang = 'tsx' }: { code: string; lang?: 'tsx' | 'bash' }) {
  const lines = code.trimEnd().split('\n');
  return (
    <div
      style={{
        background: '#0b0f19',
        borderTop: '1px solid #1d2538',
        color: '#e2e8f0',
      }}
    >
      <pre
        style={{
          margin: 0,
          padding: '14px 16px',
          fontFamily: 'var(--ui-font-mono)',
          fontSize: 12.5,
          lineHeight: 1.65,
          overflowX: 'auto',
        }}
      >
        <code>
          {lines.map((line, i) => (
            <div key={i} style={{ display: 'flex', gap: 16 }}>
              <span
                aria-hidden="true"
                style={{
                  minWidth: 18,
                  textAlign: 'right',
                  color: '#475569',
                  userSelect: 'none',
                  flexShrink: 0,
                }}
              >
                {i + 1}
              </span>
              <span style={{ whiteSpace: 'pre' }}>{highlightLine(line, lang)}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

/**
 * MUI/Vercel-style framed preview card for Storybook stories:
 * clean header bar, solid stage, unified bottom Show Code / Copy Code bar, and syntax-highlighted code drawer.
 */
export function DemoFrame({
  title,
  description,
  badge,
  actions,
  code,
  flush,
  maxWidth,
  children,
}: {
  title: string;
  description?: string;
  badge?: string;
  actions?: React.ReactNode;
  code?: string;
  flush?: boolean;
  maxWidth?: number | string;
  children: React.ReactNode;
}) {
  const [showCode, setShowCode] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const copy = () => {
    if (!code) return;
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className={code ? 'ui-demo-frame ui-demo-frame--has-code' : 'ui-demo-frame'}
      style={{
        maxWidth: maxWidth ?? 960,
        border: '1px solid var(--ui-color-border)',
        borderRadius: 14,
        background: 'var(--ui-color-surface)',
        boxShadow: 'var(--ui-shadow-sm)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 18px',
          borderBottom: '1px solid var(--ui-color-border)',
          background: 'var(--ui-color-surface-subtle)',
        }}
      >
        <div style={{ display: 'grid', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Text size="sm" weight="semibold">{title}</Text>
            {badge ? <Badge size="sm" tone="accent">{badge}</Badge> : null}
          </div>
          {description ? <Text size="xs" tone="secondary">{description}</Text> : null}
        </div>
        {actions ? <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{actions}</div> : null}
      </div>

      <div
        style={{
          padding: flush ? 0 : 28,
          background: 'var(--ui-color-surface)',
        }}
      >
        {children}
      </div>

      {code ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '8px 14px',
            borderTop: '1px solid var(--ui-color-border)',
            background: 'var(--ui-color-surface-subtle)',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                padding: '2px 6px',
                borderRadius: 5,
                border: '1px solid var(--ui-color-border)',
                background: 'var(--ui-color-surface)',
                color: 'var(--ui-color-text-secondary)',
                fontFamily: 'var(--ui-font-mono)',
                fontSize: 10.5,
                fontWeight: 600,
                letterSpacing: '0.04em',
              }}
            >
              TSX
            </span>
            <Text size="xs" tone="secondary">
              React · TypeScript · {code.trimEnd().split('\n').length}{' '}
              {code.trimEnd().split('\n').length === 1 ? 'line' : 'lines'}
            </Text>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              aria-expanded={showCode}
              className={`ui-demo-code-btn${showCode ? ' is-active' : ''}`}
            >
              <CodeGlyph />
              <span>{showCode ? 'Hide code' : 'Show code'}</span>
            </button>
            <button
              type="button"
              onClick={copy}
              className={`ui-demo-code-btn${copied ? ' is-copied' : ''}`}
            >
              {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
              <span>{copied ? 'Copied!' : 'Copy code'}</span>
            </button>
          </div>
        </div>
      ) : null}

      {code && showCode ? <SyntaxCodeBlock code={code} /> : null}
    </div>
  );
}

const STUDIO_THEMES = [
  { id: 'default', label: 'Default', dot: '#2c5df5', expr: 'undefined' },
  { id: 'editorial', label: 'Editorial', dot: '#b83b2a', expr: 'editorialTheme' },
  { id: 'terminal', label: 'Terminal', dot: '#10b981', expr: 'terminalTheme' },
  { id: 'anime', label: 'Anime', dot: '#ff2e88', expr: 'animeTheme' },
  { id: 'pixel', label: 'Pixel', dot: '#3d5afe', expr: 'pixelTheme' },
  { id: 'brutalist', label: 'Brutalist', dot: '#eab308', expr: 'brutalistTheme' },
  { id: 'sketch', label: 'Sketch', dot: '#2457c5', expr: 'sketchTheme' },
  { id: 'neon', label: 'Neon', dot: '#d946ef', expr: 'neonTheme' },
] as const;

const STUDIO_FONTS = [
  { id: 'theme', label: 'Auto', stackKey: null },
  { id: 'roboto', label: 'Roboto', stackKey: 'roboto' },
  { id: 'plusJakartaSans', label: 'Jakarta', stackKey: 'plusJakartaSans' },
  { id: 'dmSans', label: 'DM Sans', stackKey: 'dmSans' },
  { id: 'ibmPlexSans', label: 'Plex', stackKey: 'ibmPlexSans' },
  { id: 'lora', label: 'Lora', stackKey: 'lora' },
  { id: 'openDyslexic', label: 'Dyslexic', stackKey: 'openDyslexic' },
] as const;

const INSTALL_COMMANDS = {
  pnpm: 'pnpm add @chenho1998/ui @chenho1998/icons',
  npm: 'npm install @chenho1998/ui @chenho1998/icons',
  yarn: 'yarn add @chenho1998/ui @chenho1998/icons',
} as const;

const QUICK_USAGE_CODE = `import '@chenho1998/ui/styles.css';
import { ThemeProvider, Toaster, Button, toast } from '@chenho1998/ui';

export function App() {
  return (
    <ThemeProvider defaultColorScheme="system" storageKey="color-scheme">
      <Button onClick={() => toast.success('Saved changes')}>
        Save changes
      </Button>
      <Toaster />
    </ThemeProvider>
  );
}`;

const CUSTOM_THEME_CODE = `import { createTheme, withFont, FONT_STACKS } from '@chenho1998/ui';

const acme = createTheme({
  brand: '#7c3aed',                         // OKLCH 50–950 brand scale
  tokens: { radius: { md: '6px' } },        // global token overrides
  colors: { dark: { bg: '#0b0b10' } },      // per-scheme semantic colours
  components: { 'button-radius': '999px' }, // component-level tokens
  scaling: 0.9,                             // 0.9 → 36px, 1.1 → 44px
});

export const acmeRoboto = withFont(acme, FONT_STACKS.roboto);`;

interface DirectoryItem {
  name: string;
  href: string;
  isNew?: boolean;
}

interface DirectoryCategory {
  id: string;
  title: string;
  summary: string;
  items: DirectoryItem[];
}

/** React components the packages export (layout primitives and Select's parts included; ThemeProvider and icons not). */
const isComponent = ([name, value]: [string, unknown]) =>
  /^[A-Z]/.test(name) && !name.endsWith('Icon') && name !== 'ThemeProvider' &&
  (typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value));
const COMPONENT_COUNT = Object.entries(UI).filter(isComponent).length + Object.entries(Charts).filter(isComponent).length;
const ICON_COUNT = Object.keys(Icons).filter((name) => name.endsWith('Icon') && name !== 'createIcon').length;

const DIRECTORY: DirectoryCategory[] = [
  {
    id: 'Foundations',
    title: 'Foundations & Theming',
    summary: `OKLCH colour scales, 48 WCAG contrast checks, 8 themes, density scaling, 17 font stacks and ${ICON_COUNT} SVG icons.`,
    items: [
      { name: 'Design tokens', href: '?path=/docs/foundations-design-tokens--docs' },
      { name: 'ThemeProvider', href: '?path=/story/getting-started-themes--gallery' },
      { name: 'createTheme', href: '?path=/story/getting-started-themes--gallery' },
      { name: 'withFont', href: '?path=/docs/foundations-design-tokens--docs' },
      { name: 'withScaling', href: '?path=/story/getting-started-themes--gallery' },
      { name: `Icons (${ICON_COUNT})`, href: '?path=/docs/foundations-icons--docs' },
    ],
  },
  {
    id: 'Inputs & Actions',
    title: 'Inputs & Actions',
    summary: 'Buttons, clipboard actions, accessible fields, pickers, chips and multi-select comboboxes.',
    items: [
      { name: 'Button', href: '?path=/docs/inputs-actions-button--docs' },
      { name: 'IconButton', href: '?path=/docs/inputs-actions-button--docs' },
      { name: 'Toggle', href: '?path=/docs/inputs-actions-button--docs', isNew: true },
      { name: 'CopyButton', href: '?path=/docs/inputs-actions-button--docs' },
      { name: 'SplitButton', href: '?path=/docs/inputs-actions-button--docs' },
      { name: 'ButtonGroup', href: '?path=/docs/inputs-actions-button--docs' },
      { name: 'Link', href: '?path=/docs/inputs-actions-button--docs' },
      { name: 'Field', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'Fieldset', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'TextField', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'PasswordField', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'Textarea', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'TagInput', href: '?path=/docs/inputs-actions-taginput--docs' },
      { name: 'Select', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'Combobox', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'NumberField', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'Checkbox', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'RadioGroup', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'Switch', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'Slider', href: '?path=/docs/inputs-actions-text-forms--docs' },
      { name: 'ColorPicker', href: '?path=/docs/inputs-actions-colorpicker--docs' },
      { name: 'DatePicker', href: '?path=/docs/inputs-actions-date-time-pickers--docs' },
      { name: 'DateRangePicker', href: '?path=/docs/inputs-actions-date-time-pickers--docs' },
      { name: 'TimePicker', href: '?path=/docs/inputs-actions-date-time-pickers--docs' },
      { name: 'Calendar', href: '?path=/docs/inputs-actions-date-time-pickers--docs' },
      { name: 'SegmentedControl', href: '?path=/docs/inputs-actions-segmentedcontrol--docs' },
      { name: 'ToggleGroup', href: '?path=/docs/inputs-actions-segmentedcontrol--docs' },
      { name: 'PinInput', href: '?path=/docs/inputs-actions-pininput--docs' },
      { name: 'FileUpload', href: '?path=/docs/inputs-actions-fileupload--docs' },
      { name: 'Rating', href: '?path=/docs/inputs-actions-rating--docs' },
      { name: 'Form & useForm', href: '?path=/docs/inputs-actions-form--docs', isNew: true },
      { name: 'CheckboxCard', href: '?path=/docs/inputs-actions-checkboxcard-radiocard--docs', isNew: true },
      { name: 'RadioCard', href: '?path=/docs/inputs-actions-checkboxcard-radiocard--docs', isNew: true },
      { name: 'Editable', href: '?path=/docs/inputs-actions-editable--docs', isNew: true },
    ],
  },
  {
    id: 'Data Display',
    title: 'Data Display',
    summary: 'Sortable data grids, syntax code blocks, carousels, name-coloured avatars, trees, stats and timelines.',
    items: [
      { name: 'DataTable', href: '?path=/docs/data-display-datatable--docs' },
      { name: 'SortableList', href: '?path=/docs/data-display-sortablelist--docs', isNew: true },
      { name: 'LineChart & AreaChart', href: '?path=/docs/data-display-linechart--docs', isNew: true },
      { name: 'BarChart', href: '?path=/docs/data-display-barchart--docs', isNew: true },
      { name: 'SegmentedBar', href: '?path=/docs/data-display-segmentedbar--docs', isNew: true },
      { name: 'Sparkline', href: '?path=/docs/data-display-charts--docs' },
      { name: 'ProgressCircle', href: '?path=/docs/data-display-charts--docs' },
      { name: 'BarList', href: '?path=/docs/data-display-charts--docs' },
      { name: 'CodeBlock', href: '?path=/docs/data-display-codeblock--docs' },
      { name: 'Code', href: '?path=/docs/data-display-codeblock--docs' },
      { name: 'Carousel', href: '?path=/docs/data-display-carousel--docs' },
      { name: 'Image', href: '?path=/docs/data-display-image--docs', isNew: true },
      { name: 'Table', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'Card', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'Avatar', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'AvatarGroup', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'Badge', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'Tag', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'Accordion', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'EmptyState', href: '?path=/docs/data-display-tables-cards--docs' },
      { name: 'Stat', href: '?path=/docs/data-display-stat--docs' },
      { name: 'DescriptionList', href: '?path=/docs/data-display-descriptionlist--docs' },
      { name: 'Timeline', href: '?path=/docs/data-display-timeline--docs' },
      { name: 'TreeView', href: '?path=/docs/data-display-treeview--docs' },
    ],
  },
  {
    id: 'Feedback',
    title: 'Feedback',
    summary: 'Page-wide banners, soft/outline/accent inline alerts, promise toasts, progress bars and skeletons.',
    items: [
      { name: 'Banner', href: '?path=/docs/feedback-banner--docs' },
      { name: 'Alert', href: '?path=/docs/feedback-alerts-toasts--docs' },
      { name: 'Toaster & toast()', href: '?path=/docs/feedback-alerts-toasts--docs' },
      { name: 'Progress', href: '?path=/docs/feedback-alerts-toasts--docs' },
      { name: 'Meter', href: '?path=/docs/feedback-alerts-toasts--docs' },
      { name: 'Spinner', href: '?path=/docs/feedback-alerts-toasts--docs' },
      { name: 'Skeleton', href: '?path=/docs/feedback-alerts-toasts--docs' },
    ],
  },
  {
    id: 'Navigation & Layout',
    title: 'Navigation & Layout',
    summary: 'Collapsible sidebars, split-pane resizables, steppers, desktop menubars, tabs and responsive grids.',
    items: [
      { name: 'Sidebar', href: '?path=/docs/navigation-layout-sidebar--docs' },
      { name: 'Resizable', href: '?path=/docs/navigation-layout-resizable--docs' },
      { name: 'Stepper', href: '?path=/docs/navigation-layout-stepper--docs' },
      { name: 'Menubar', href: '?path=/docs/navigation-layout-menus--docs' },
      { name: 'ContextMenu', href: '?path=/docs/navigation-layout-menus--docs' },
      { name: 'NavigationMenu', href: '?path=/docs/navigation-layout-navigationmenu--docs', isNew: true },
      { name: 'Tabs', href: '?path=/docs/navigation-layout-tabs-pagination--docs' },
      { name: 'Breadcrumbs', href: '?path=/docs/navigation-layout-tabs-pagination--docs' },
      { name: 'Pagination', href: '?path=/docs/navigation-layout-tabs-pagination--docs' },
      { name: 'Collapsible', href: '?path=/docs/navigation-layout-collapsible--docs' },
      { name: 'AspectRatio', href: '?path=/docs/navigation-layout-aspectratio--docs', isNew: true },
      { name: 'Box / Stack / Grid', href: '?path=/docs/navigation-layout-tabs-pagination--docs' },
      { name: 'Container / Divider', href: '?path=/docs/navigation-layout-tabs-pagination--docs' },
      { name: 'Blockquote', href: '?path=/docs/data-display-tables-cards--docs' },
    ],
  },
  {
    id: 'Overlays & Utilities',
    title: 'Overlays & Templates',
    summary: '⌘K command palette, focus-trapped dialogs, drawers, popovers, hover cards and full-page templates.',
    items: [
      { name: 'CommandPalette', href: '?path=/docs/overlays-utilities-commandpalette--docs' },
      { name: 'Dialog', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
      { name: 'AlertDialog', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
      { name: 'Drawer', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
      { name: 'DropdownMenu', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
      { name: 'Popover', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
      { name: 'Tooltip', href: '?path=/docs/overlays-utilities-dialogs-drawers--docs' },
      { name: 'HoverCard', href: '?path=/docs/overlays-utilities-hovercard--docs' },
      { name: 'Kbd', href: '?path=/docs/overlays-utilities-kbd-scrollarea--docs' },
      { name: 'ScrollArea', href: '?path=/docs/overlays-utilities-kbd-scrollarea--docs' },
      { name: 'Hooks', href: '?path=/docs/overlays-utilities-hooks--docs', isNew: true },
      { name: 'App Shell Template', href: '?path=/story/templates-app-shell--dashboard' },
      { name: 'Settings Template', href: '?path=/story/templates-settings-page--settings-page' },
      { name: 'Auth Template', href: '?path=/story/templates-authentication--authentication-flow' },
      { name: 'Pricing & Billing Template', href: '?path=/story/templates-pricing-billing--pricing-and-billing' },
    ],
  },
];

const GUIDE_CARDS = [
  {
    title: 'Theme Builder',
    badge: 'v0.4 Studio',
    desc: 'Customize OKLCH brand & neutral palettes, radius, density, font, RTL direction and locales, then export code.',
    href: '?path=/story/getting-started-theme-builder--builder',
    icon: <SunIcon size="sm" />,
  },
  {
    title: 'Design Tokens',
    badge: 'OKLCH · 17 fonts',
    desc: 'Inspect contrast-checked semantic roles (48 checks), palettes, font stacks, spacing, focus halos and shadows.',
    href: '?path=/docs/foundations-design-tokens--docs',
    icon: <ChartIcon size="sm" />,
  },
  {
    title: 'Icons Library',
    badge: `${ICON_COUNT} icons`,
    desc: 'Search and copy tree-shakeable stroke icons from @chenho1998/icons or build custom icons with createIcon().',
    href: '?path=/docs/foundations-icons--docs',
    icon: <FolderIcon size="sm" />,
  },
  {
    title: 'App Shell Template',
    badge: 'Live demo',
    desc: 'Production workspace dashboard combining Sidebar, Banner, CommandPalette, Stats, Stepper and Timeline.',
    href: '?path=/story/templates-app-shell--dashboard',
    icon: <HomeIcon size="sm" />,
  },
  {
    title: 'Usage Guidelines',
    badge: 'Best practices',
    desc: 'When to choose Banner vs Alert vs Toast, DataTable vs Table, controlled state patterns, a11y and SSR.',
    href: '?path=/docs/getting-started-usage-guidelines--docs',
    icon: <SettingsIcon size="sm" />,
  },
  {
    title: 'Migration Guide',
    badge: 'v0.5',
    desc: 'Upgrading to v0.5, v0.4 and v0.3: what changes, the new components, layered dark surfaces, focus halos and opt-out recipes.',
    href: '?path=/docs/getting-started-migration-guide--docs',
    icon: <ExternalLinkIcon size="sm" />,
  },
];

function buildStudioSnippet(themeId: string, fontId: string, scalingId: string, scheme: ColorScheme): string {
  const themeEntry = STUDIO_THEMES.find((t) => t.id === themeId) ?? STUDIO_THEMES[0]!;
  const fontEntry = STUDIO_FONTS.find((f) => f.id === fontId) ?? STUDIO_FONTS[0]!;
  let expr: string = themeEntry.expr;
  if (fontEntry.stackKey) {
    expr = `withFont(${expr}, FONT_STACKS.${fontEntry.stackKey})`;
  }
  if (scalingId !== '1') {
    expr = `withScaling(${expr}, ${scalingId})`;
  }
  if (expr === 'undefined') {
    return `<ThemeProvider colorScheme="${scheme}">\n  <App />\n</ThemeProvider>`;
  }
  return `<ThemeProvider theme={${expr}} colorScheme="${scheme}">\n  <App />\n</ThemeProvider>`;
}

/**
 * Flagship Docs landing page rendered in Introduction.mdx:
 * synced to the global Scheme / Theme / Density / Font toolbar, with split Bento hero,
 * interactive 8-theme studio, CodeBlock quick-start pair, searchable component directory and guides grid.
 */
export function IntroLanding() {
  const { scheme: docsScheme, themeId: docsThemeId, font: docsFont, scaling: docsScaling, dir: docsDir, theme: docsTheme } = useDocsGlobals();

  const [heroTab, setHeroTab] = React.useState('controls');
  const [pkgMgr, setPkgMgr] = React.useState<'pnpm' | 'npm' | 'yarn'>('pnpm');
  const [studioThemeOverride, setStudioThemeOverride] = React.useState<{ base: string; value: string } | null>(null);
  const [studioSchemeOverride, setStudioSchemeOverride] = React.useState<{ base: ColorScheme; value: ColorScheme } | null>(null);
  const [studioScalingOverride, setStudioScalingOverride] = React.useState<{ base: string; value: string } | null>(null);
  const [studioFontOverride, setStudioFontOverride] = React.useState<{ base: string; value: string } | null>(null);

  const [progress, setProgress] = React.useState(72);
  const [notified, setNotified] = React.useState(true);
  const [dirCategory, setDirCategory] = React.useState<string>('All');
  const [dirQuery, setDirQuery] = React.useState('');

  const normalizedDocsScaling = docsScaling === '0.9' || docsScaling === '1.1' ? docsScaling : '1';
  const studioThemeId = studioThemeOverride?.base === docsThemeId ? studioThemeOverride.value : docsThemeId;
  const studioScheme: ColorScheme = studioSchemeOverride?.base === docsScheme ? studioSchemeOverride.value : docsScheme;
  const studioScaling = studioScalingOverride?.base === normalizedDocsScaling ? studioScalingOverride.value : normalizedDocsScaling;
  const studioFont = studioFontOverride?.base === docsFont ? studioFontOverride.value : docsFont;

  const studioResolvedTheme = React.useMemo(
    () => resolveStorybookTheme(studioThemeId, studioFont, studioScaling),
    [studioThemeId, studioFont, studioScaling],
  );
  const studioSnippet = buildStudioSnippet(studioThemeId, studioFont, studioScaling, studioScheme);

  const q = dirQuery.trim().toLowerCase();
  const filteredDirectory = DIRECTORY
    .filter((cat) => dirCategory === 'All' || cat.id === dirCategory)
    .map((cat) => ({
      ...cat,
      items: cat.items.filter((item) => !q || item.name.toLowerCase().includes(q) || cat.title.toLowerCase().includes(q)),
    }))
    .filter((cat) => cat.items.length > 0);

  return (
    <ThemeProvider className="sb-unstyled" colorScheme={docsScheme} theme={docsTheme} dir={docsDir} style={{ background: 'transparent' }}>
      <Stack gap={10} style={{ marginBottom: 36 }}>
        {/* 1. Split Bento Hero */}
        <section
          aria-label="Library overview"
          style={{
            position: 'relative',
            padding: '32px 28px',
            borderRadius: 'var(--ui-radius-xl)',
            border: '1px solid var(--ui-color-border)',
            background:
              docsScheme === 'dark'
                ? 'radial-gradient(620px 280px at 88% -10%, color-mix(in srgb, var(--ui-color-accent) 24%, transparent), transparent 68%), linear-gradient(180deg, var(--ui-color-surface-raised) 0%, var(--ui-color-bg) 100%)'
                : 'radial-gradient(620px 280px at 90% -12%, color-mix(in srgb, var(--ui-color-accent) 15%, transparent), transparent 68%), linear-gradient(180deg, var(--ui-color-surface) 0%, var(--ui-color-surface-subtle) 100%)',
            boxShadow: 'inset 0 1px 0 var(--ui-color-surface-highlight), var(--ui-shadow-sm)',
          }}
        >
          <Grid minChildWidth="320px" gap={6} stretch style={{ alignItems: 'center' }}>
            <Stack gap={4}>
              <Stack direction="row" gap={2} align="center" wrap>
                <Badge tone="accent" variant="solid" style={{ height: 24, paddingInline: 10 }}>{CURRENT_VERSION}</Badge>
                <Badge tone="neutral" variant="outline" style={{ height: 24, paddingInline: 11 }}>{COMPONENT_COUNT} Components</Badge>
                <Badge tone="neutral" variant="outline" style={{ height: 24, paddingInline: 11 }}>5 Locales · RTL</Badge>
                <Badge tone="success" variant="subtle" style={{ height: 24, paddingInline: 11 }}>axe-tested · WCAG AA</Badge>
              </Stack>

              <Stack gap={2}>
                <Heading level={1} size="4xl" style={{ margin: 0, letterSpacing: '-0.03em' }}>
                  Accessible, expressive React interfaces built on OKLCH tokens
                </Heading>
                <Text size="md" tone="secondary" style={{ margin: 0, lineHeight: 1.65 }}>
                  Production-ready React 18/19 primitives powered by Radix focus &amp; ARIA behaviour, CSS{' '}
                  <Code>@layer</Code> styling, 8 expressive themes, live density scaling and 17 font stacks.
                </Text>
              </Stack>

              <Stack direction="row" gap={2} align="center" wrap>
                <Button onClick={() => navigateTop('?path=/story/getting-started-theme-builder--builder')}>
                  Open Theme Builder
                </Button>
                <Button
                  variant="outline"
                  tone="neutral"
                  onClick={() => navigateTop('?path=/story/templates-app-shell--dashboard')}
                >
                  App Shell
                </Button>
                <Button
                  variant="outline"
                  tone="neutral"
                  startIcon={<SunIcon size="sm" />}
                  onClick={() => navigateTop('?path=/story/getting-started-themes--gallery')}
                >
                  Themes Gallery
                </Button>
                <Button
                  variant="outline"
                  tone="neutral"
                  startIcon={<ChartIcon size="sm" />}
                  onClick={() => navigateTop('?path=/docs/foundations-design-tokens--docs')}
                >
                  Design Tokens
                </Button>
                <Button
                  asChild
                  variant="ghost"
                  tone="neutral"
                  endIcon={<ExternalLinkIcon size={14} />}
                >
                  <a href="https://github.com/chenho1998/ui-library" target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </Button>
              </Stack>

              <CodeBlock
                language="bash"
                title="Install"
                code={INSTALL_COMMANDS[pkgMgr]}
                actions={
                  <Stack direction="row" gap={1}>
                    {(['pnpm', 'npm', 'yarn'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPkgMgr(m)}
                        style={{
                          height: 24,
                          padding: '0 8px',
                          borderRadius: 5,
                          border: `1px solid ${pkgMgr === m ? '#3b5bdb' : 'transparent'}`,
                          background: pkgMgr === m ? '#1a274c' : 'transparent',
                          color: pkgMgr === m ? '#bfdbfe' : '#94a3b8',
                          fontFamily: 'var(--ui-font-mono)',
                          fontSize: 11.5,
                          fontWeight: pkgMgr === m ? 600 : 500,
                          cursor: 'pointer',
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </Stack>
                }
              />
            </Stack>

            {/* Right-column interactive showcase card */}
            <Card variant="elevated" padding="sm" style={{ gap: 14 }}>
              <Stack direction="row" justify="between" align="center" gap={2} wrap>
                <Stack direction="row" gap={2} align="center">
                  <AvatarGroup aria-label="Design system maintainers" size="xs" max={4}>
                    <Avatar name="Aisha Rahman" />
                    <Avatar name="Daniel Lim" />
                    <Avatar name="Wei Ling Tan" />
                    <Avatar name="Marcus Wong" />
                    <Avatar name="Priya Nair" />
                  </AvatarGroup>
                  <Text size="xs" tone="secondary">v0.4 Foundations</Text>
                </Stack>
                <SegmentedControl
                  size="sm"
                  aria-label="Hero showcase view"
                  value={heroTab}
                  onValueChange={setHeroTab}
                  items={[
                    { value: 'controls', label: 'Controls' },
                    { value: 'metrics', label: 'Budgets' },
                  ]}
                />
              </Stack>

              {heroTab === 'controls' ? (
                <Stack gap={3}>
                  <TagInput
                    size="sm"
                    label="Release capabilities"
                    defaultValue={['OKLCH Tokens', 'Radix ARIA', 'Roboto']}
                    placeholder="Add tag…"
                    maxTags={5}
                  />
                  <Switch
                    size="sm"
                    label="Enforce 44 WCAG contrast checks on build"
                    defaultChecked
                  />
                  <Stack direction="row" justify="between" align="center" gap={2} wrap>
                    <CopyButton value="pnpm add @chenho1998/ui" label="Copy install" />
                    <Button size="sm" onClick={() => toast.success('Preview notification triggered')}>
                      Trigger toast
                    </Button>
                  </Stack>
                </Stack>
              ) : (
                <Stack gap={3}>
                  <Grid minChildWidth="135px" gap={3} stretch>
                    <Card variant="subtle" padding="sm">
                      <Stat label="Core CSS" value="15.6 KB" change={-2.5} invertTrend changeLabel="budget 16 KB" />
                    </Card>
                    <Card variant="subtle" padding="sm">
                      <Stat label="Contrast checks" value="44 / 44" change={46.7} changeLabel="WCAG AA" />
                    </Card>
                  </Grid>
                  <Alert tone="success" variant="accent" title="Zero runtime style overhead">
                    Tokens compile to static CSS variables inside <Code>@layer ui</Code>.
                  </Alert>
                </Stack>
              )}
            </Card>
          </Grid>
        </section>

        {/* 2. Interactive Theme, Density & Font Studio */}
        <section aria-labelledby="live-studio">
          <Stack gap={3}>
            <Stack direction="row" justify="between" align="end" gap={2} wrap>
              <Stack gap={1}>
                <Heading level={2} size="xl" id="live-studio" style={{ margin: 0 }}>
                  Interactive theme, density &amp; font studio
                </Heading>
                <Text size="sm" tone="secondary">
                  Switch all 8 themes, density multipliers and fonts below — or use the global toolbar at the top of Storybook.
                </Text>
              </Stack>
              <Badge tone="accent" variant="subtle">Synced with toolbar</Badge>
            </Stack>

            <DemoFrame
              title="Live component matrix"
              description="Every component inside this stage responds to one ThemeProvider prop."
              badge={`${studioThemeId} · ${studioScaling}× · ${studioFont === 'theme' ? 'auto font' : studioFont}`}
              flush
              actions={
                <Button
                  size="sm"
                  variant="outline"
                  tone="neutral"
                  aria-label="Toggle studio colour scheme"
                  startIcon={studioScheme === 'dark' ? <SunIcon size={14} /> : <MoonIcon size={14} />}
                  onClick={() => setStudioSchemeOverride({ base: docsScheme, value: studioScheme === 'dark' ? 'light' : 'dark' })}
                >
                  {studioScheme === 'dark' ? 'Light' : 'Dark'}
                </Button>
              }
            >
              {/* Studio Control Strip */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '12px 20px',
                  borderBottom: '1px solid var(--ui-color-border)',
                  background: 'var(--ui-color-surface-subtle)',
                }}
              >
                <Stack direction="row" gap={1} align="center" wrap>
                  {STUDIO_THEMES.map((t) => {
                    const active = studioThemeId === t.id;
                    return (
                      <Button
                        key={t.id}
                        size="sm"
                        variant={active ? 'solid' : 'ghost'}
                        tone={active ? 'accent' : 'neutral'}
                        startIcon={
                          <span
                            aria-hidden="true"
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 999,
                              background: active ? 'currentcolor' : t.dot,
                            }}
                          />
                        }
                        onClick={() => {
                          setStudioThemeOverride({ base: docsThemeId, value: t.id });
                          if (t.id === 'neon' && studioSchemeOverride === null && docsScheme === 'light') {
                            setStudioSchemeOverride({ base: docsScheme, value: 'dark' });
                          }
                        }}
                      >
                        {t.label}
                      </Button>
                    );
                  })}
                </Stack>

                <Stack direction="row" gap={2} align="center" wrap>
                  <SegmentedControl
                    size="sm"
                    aria-label="Studio density"
                    value={studioScaling}
                    onValueChange={(v) => setStudioScalingOverride({ base: normalizedDocsScaling, value: v })}
                    items={[
                      { value: '0.9', label: '0.9×' },
                      { value: '1', label: '1×' },
                      { value: '1.1', label: '1.1×' },
                    ]}
                  />
                  <SegmentedControl
                    size="sm"
                    aria-label="Studio font"
                    value={STUDIO_FONTS.some((f) => f.id === studioFont) ? studioFont : 'theme'}
                    onValueChange={(v) => setStudioFontOverride({ base: docsFont, value: v })}
                    items={STUDIO_FONTS.slice(0, 4).map((f) => ({ value: f.id, label: f.label }))}
                  />
                </Stack>
              </div>

              <ThemeProvider theme={studioResolvedTheme} colorScheme={studioScheme} dir={docsDir} style={{ padding: 24 }}>
                <Stack gap={4}>
                  <Banner
                    tone="accent"
                    title="Live themed stage"
                    action={
                      <Button
                        size="sm"
                        variant="outline"
                        tone="neutral"
                        onClick={() => setProgress((p) => (p >= 100 ? 28 : Math.min(100, p + 18)))}
                      >
                        Advance progress
                      </Button>
                    }
                  >
                    Rendering in <strong>{studioScheme}</strong> mode at <strong>{studioScaling}×</strong> density.
                  </Banner>

                  <Grid minChildWidth="280px" gap={4} stretch>
                    <Card variant="outline">
                      <Card.Header>
                        <Card.Title level={3}>Workspace settings</Card.Title>
                        <Card.Description>Unified field outlines and soft focus halos.</Card.Description>
                      </Card.Header>
                      <Stack gap={3}>
                        <TextField label="Workspace name" defaultValue="Acme Design System" />
                        <TagInput label="Stack tags" defaultValue={['React', 'Tokens']} placeholder="Add tag…" maxTags={4} />
                        <Switch
                          label="Auto-publish Storybook"
                          description="Deploy GitHub Pages on merge to main."
                          checked={notified}
                          onCheckedChange={setNotified}
                        />
                        <Stack direction="row" gap={2} wrap>
                          <Button size="sm" onClick={() => toast.success('Settings saved')}>Save</Button>
                          <Button size="sm" variant="outline" tone="neutral">Reset</Button>
                        </Stack>
                      </Stack>
                    </Card>

                    <Card variant="outline">
                      <Card.Header>
                        <Card.Title level={3}>Release readiness</Card.Title>
                        <Card.Description>Automated contrast, a11y and bundle budgets.</Card.Description>
                      </Card.Header>
                      <Stack gap={3}>
                        <Meter
                          label="Core CSS budget"
                          value={progress}
                          low={75}
                          high={92}
                          optimum={50}
                          valueLabel={`${((progress / 100) * 16).toFixed(1)} / 16 KB`}
                        />
                        <Stack direction="row" gap={2} align="center" justify="between" wrap>
                          <AvatarGroup aria-label="Reviewers" size="sm" max={3}>
                            <Avatar name="Aisha Rahman" status="online" />
                            <Avatar name="Daniel Lim" status="online" />
                            <Avatar name="Priya Nair" status="away" />
                            <Avatar name="Ravi Kumar" />
                          </AvatarGroup>
                          <Stack direction="row" gap={2} align="center" wrap>
                            <Sparkline data={[32, 38, 44, 49, 58, 66, 78]} tone="success" width={76} height={26} />
                            <Badge tone="success">134 tests</Badge>
                          </Stack>
                        </Stack>
                        <Alert tone="success" title="All 48 contrast checks passed">
                          24 semantic pairs verified across light &amp; dark surfaces.
                        </Alert>
                        <CodeBlock surface="surface" language="tsx" title="Live snippet" code={studioSnippet} />
                      </Stack>
                    </Card>
                  </Grid>
                </Stack>
              </ThemeProvider>
            </DemoFrame>
          </Stack>
        </section>

        {/* 3. Quick Usage & Custom Theming */}
        <section aria-labelledby="quick-usage">
          <Stack gap={3}>
            <Stack gap={1}>
              <Heading level={2} size="xl" id="quick-usage" style={{ margin: 0 }}>
                Quick usage &amp; custom theming
              </Heading>
              <Text size="sm" tone="secondary">
                Import <Code>@chenho1998/ui/styles.css</Code> once, wrap your app in <Code>ThemeProvider</Code>, and customise palettes, density or fonts in a few lines.
              </Text>
            </Stack>
            <Grid minChildWidth="340px" gap={4} stretch>
              <CodeBlock
                title="App.tsx"
                language="tsx"
                showLineNumbers
                highlightLines={[6, 7]}
                code={QUICK_USAGE_CODE}
              />
              <CodeBlock
                title="theme.ts"
                language="tsx"
                showLineNumbers
                highlightLines={[4, 8, 11]}
                code={CUSTOM_THEME_CODE}
              />
            </Grid>
          </Stack>
        </section>

        {/* 4. Interactive Searchable Component Directory */}
        <section aria-labelledby="component-directory">
          <Stack gap={4}>
            <Stack direction="row" justify="between" align="end" gap={3} wrap>
              <Stack gap={1}>
                <Heading level={2} size="xl" id="component-directory" style={{ margin: 0 }}>
                  Component directory
                </Heading>
                <Text size="sm" tone="secondary">
                  Browse all {COMPONENT_COUNT} components, theming utilities and full-page templates. Click any pill to open its interactive docs.
                </Text>
              </Stack>
              <div style={{ width: 260, maxWidth: '100%' }}>
                <TextField
                  size="sm"
                  label="Filter components"
                  hideLabel
                  placeholder={`Filter ${COMPONENT_COUNT} components…`}
                  value={dirQuery}
                  onChange={(e) => setDirQuery(e.target.value)}
                  startAdornment={<SearchIcon size="sm" />}
                />
              </div>
            </Stack>

            <Stack direction="row" gap={1} wrap>
              {['All', ...DIRECTORY.map((c) => c.id)].map((cat) => {
                const active = dirCategory === cat;
                return (
                  <Button
                    key={cat}
                    size="sm"
                    variant={active ? 'solid' : 'outline'}
                    tone={active ? 'accent' : 'neutral'}
                    onClick={() => setDirCategory(cat)}
                  >
                    {cat}
                  </Button>
                );
              })}
            </Stack>

            {filteredDirectory.length === 0 ? (
              <Card variant="subtle" padding="sm">
                <EmptyState
                  title={`No components matching “${dirQuery}”`}
                  description="Try searching by category (Forms, Data, Feedback, Overlays) or clear the filter."
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      tone="neutral"
                      onClick={() => {
                        setDirQuery('');
                        setDirCategory('All');
                      }}
                    >
                      Clear filter
                    </Button>
                  }
                />
              </Card>
            ) : (
              <Grid minChildWidth="300px" gap={4} stretch>
                {filteredDirectory.map((cat) => (
                  <Card key={cat.id} variant="outline" padding="sm" style={{ gap: 12 }}>
                    <Stack gap={1}>
                      <Stack direction="row" justify="between" align="center" gap={2}>
                        <Heading level={3} size="md" style={{ margin: 0 }}>{cat.title}</Heading>
                        <Badge size="sm" tone="neutral">{cat.items.length}</Badge>
                      </Stack>
                      <Text size="xs" tone="secondary">{cat.summary}</Text>
                    </Stack>
                    <Stack direction="row" gap={1} wrap>
                      {cat.items.map((item) => (
                        <Button
                          key={item.name}
                          size="sm"
                          variant="outline"
                          tone={item.isNew ? 'accent' : 'neutral'}
                          onClick={() => navigateTop(item.href)}
                          style={{ height: 28, paddingInline: 10, fontSize: 12 }}
                        >
                          {item.name}
                          {item.isNew ? (
                            <span
                              style={{
                                marginInlineStart: 4,
                                fontSize: 10,
                                fontWeight: 700,
                                opacity: 0.85,
                              }}
                            >
                              NEW
                            </span>
                          ) : null}
                        </Button>
                      ))}
                    </Stack>
                  </Card>
                ))}
              </Grid>
            )}
          </Stack>
        </section>

        {/* 5. Guides & Templates */}
        <section aria-labelledby="start-exploring">
          <Stack gap={3}>
            <Heading level={2} size="xl" id="start-exploring" style={{ margin: 0 }}>
              Guides &amp; templates
            </Heading>
            <Grid minChildWidth="260px" gap={4} stretch>
              {GUIDE_CARDS.map((item) => (
                <Card
                  key={item.title}
                  variant="outline"
                  padding="sm"
                  interactive
                  role="button"
                  tabIndex={0}
                  onClick={() => navigateTop(item.href)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateTop(item.href);
                    }
                  }}
                >
                  <Stack gap={2}>
                    <Stack direction="row" justify="between" align="center" gap={2}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          background: 'var(--ui-color-accent-subtle)',
                          color: 'var(--ui-color-accent-text)',
                        }}
                      >
                        {item.icon}
                      </span>
                      <Badge size="sm" tone="neutral">{item.badge}</Badge>
                    </Stack>
                    <Text weight="semibold" size="md">{item.title}</Text>
                    <Text size="sm" tone="secondary">{item.desc}</Text>
                  </Stack>
                </Card>
              ))}
            </Grid>
          </Stack>
        </section>
      </Stack>
    </ThemeProvider>
  );
}
