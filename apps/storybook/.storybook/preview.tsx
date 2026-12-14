import * as React from 'react';
import type { Preview } from '@storybook/react-vite';
import { ThemeProvider, Toaster } from '@chenho1998/ui';
import '../../../packages/ui/src/styles/index.css';
import './charts.css';
import { ComponentDocPage } from '../stories/ComponentDocPage';
import { ThemedDocsContainer } from '../stories/DocsChrome';
import { resolveStorybookTheme } from '../stories/themeConfig';
// Fonts load from Fontsource packages (no font CDN). An app imports only the faces its themes use.
import '@fontsource/m-plus-rounded-1c/400.css';
import '@fontsource/m-plus-rounded-1c/500.css';
import '@fontsource/m-plus-rounded-1c/700.css';
import '@fontsource/mochiy-pop-one/400.css';
import '@fontsource/opendyslexic/400.css';
import '@fontsource/opendyslexic/700.css';
import '@fontsource/silkscreen/400.css';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/patrick-hand/400.css';
import '@fontsource/orbitron/700.css';
import '@fontsource/exo-2/400.css';
import '@fontsource/exo-2/500.css';
import '@fontsource/exo-2/600.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/600.css';
import '@fontsource/roboto/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/lora/400.css';
import '@fontsource/lora/500.css';
import '@fontsource/lora/600.css';
import '@fontsource/lora/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '@fontsource/jetbrains-mono/700.css';

/** Strip Storybook's internal `<DemoFrame ...>` shell from auto-generated Playground snippets so Show/Copy Code yields clean JSX. */
function unwrapDemoFrameSource(src: string): string {
  const trimmed = src.trim();
  if (!trimmed.startsWith('<DemoFrame') || !trimmed.endsWith('</DemoFrame>')) return src;
  let depth = 0;
  let inQuote: string | null = null;
  let openEnd = -1;
  for (let i = '<DemoFrame'.length; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (inQuote) {
      if (ch === inQuote && trimmed[i - 1] !== '\\') inQuote = null;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      inQuote = ch;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
    } else if (ch === '>' && depth === 0) {
      openEnd = i;
      break;
    }
  }
  if (openEnd === -1) return src;
  const inner = trimmed.slice(openEnd + 1, -'</DemoFrame>'.length).replace(/^\n+|\n+$/g, '');
  const lines = inner.split('\n');
  const minIndent = lines.reduce((min, line) => {
    if (!line.trim()) return min;
    const n = line.match(/^ */)?.[0].length ?? 0;
    return Math.min(min, n);
  }, Infinity);
  if (!Number.isFinite(minIndent)) return inner.trim();
  return lines.map((l) => l.slice(minIndent)).join('\n');
}

const preview: Preview = {
  // Unified MUI-style sidebar: each component renders as one clean Docs leaf (stories stay accessible in Docs and /iframe.html).
  tags: ['autodocs', '!dev'],
  // Globals are driven by the custom inline MUI toolbar registered in manager.tsx (no dropdowns).
  initialGlobals: { scheme: 'dark', theme: 'default', font: 'theme', scaling: '1', dir: 'ltr' },
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    docs: {
      container: ThemedDocsContainer,
      page: ComponentDocPage,
      source: {
        transform: unwrapDemoFrameSource,
      },
      toc: {
        title: 'On this page',
        headingSelector: 'h2',
      },
    },
    options: {
      // Same order as NAV_ORDER in stories/componentRegistry.ts (the docs pages' own navigation); keep the two in step.
      storySort: {
        order: [
          'Getting Started', ['Introduction', 'Usage guidelines', 'Themes', 'Theme Builder', 'Migration guide'],
          'Foundations', ['Design tokens', 'Icons'],
          'Inputs & Actions', ['Button', 'Text & Forms', 'Form', 'TagInput', 'ColorPicker', 'Date & Time Pickers', 'FileUpload', 'PinInput', 'Rating', 'CheckboxCard & RadioCard', 'Editable', 'SegmentedControl'],
          'Data Display', ['DataTable', 'SortableList', 'Charts', 'LineChart', 'BarChart', 'SegmentedBar', 'CodeBlock', 'Carousel', 'Image', 'Tables & Cards', 'DescriptionList', 'Stat', 'Timeline', 'TreeView'],
          'Feedback', ['Banner', 'Alerts & Toasts'],
          'Navigation & Layout', ['Resizable', 'Sidebar', 'Stepper', 'Menus', 'NavigationMenu', 'Tabs & Pagination', 'Collapsible', 'AspectRatio'],
          'Overlays & Utilities', ['CommandPalette', 'Dialogs & Drawers', 'HoverCard', 'Kbd & ScrollArea', 'Hooks'],
          'Templates', ['App Shell', 'Settings Page', 'Authentication', 'Pricing & Billing'],
        ],
      },
    },
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: { test: 'error' },
  },
  decorators: [
    (Story, ctx) => {
      const theme = resolveStorybookTheme(ctx.globals.theme, ctx.globals.font, ctx.globals.scaling);
      const isFullscreen = ctx.parameters.layout === 'fullscreen';
      const isDocs = ctx.viewMode === 'docs';
      return (
        <ThemeProvider
          className={isDocs ? 'sb-unstyled' : undefined}
          colorScheme={ctx.globals.scheme}
          theme={theme}
          dir={ctx.globals.dir === 'rtl' ? 'rtl' : undefined}
          style={{ padding: isFullscreen ? 0 : 24, minHeight: isDocs ? undefined : '100vh' }}
        >
          <Story />
          <Toaster />
        </ThemeProvider>
      );
    },
  ],
};
export default preview;
