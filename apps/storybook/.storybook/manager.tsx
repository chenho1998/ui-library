import * as React from 'react';
import { addons, types, useGlobals, useStorybookApi } from 'storybook/manager-api';
import { create } from 'storybook/theming';

const shared = {
  brandTitle: 'UI Library',
  brandUrl: 'https://github.com/chenho1998/ui-library',
  brandTarget: '_blank',
  appBorderRadius: 10,
  inputBorderRadius: 8,
  fontBase: "Inter, -apple-system, 'Segoe UI', Roboto, sans-serif",
  fontCode: "'JetBrains Mono', ui-monospace, Menlo, monospace",
};

const lightTheme = create({
  ...shared,
  base: 'light',
  brandImage: 'logo.svg',
  colorPrimary: '#2c5df5',
  colorSecondary: '#2c5df5',
  appBg: '#f8fafc',
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: '#e2e6ee',
  textColor: '#17191d',
  textMutedColor: '#5b6472',
  barBg: '#ffffff',
  barTextColor: '#5b6472',
  barSelectedColor: '#2c5df5',
  barHoverColor: '#2c5df5',
  inputBg: '#ffffff',
  inputBorder: '#d8dee9',
  inputTextColor: '#17191d',
});

const darkTheme = create({
  ...shared,
  base: 'dark',
  brandImage: 'logo-dark.svg',
  colorPrimary: '#4c7dfe',
  colorSecondary: '#769fff',
  appBg: '#090b10',
  appContentBg: '#10131c',
  appPreviewBg: '#090b10',
  appBorderColor: '#232a3b',
  textColor: '#f1f5f9',
  textMutedColor: '#9fb0c7',
  barBg: '#0d1017',
  barTextColor: '#9fb0c7',
  barSelectedColor: '#769fff',
  barHoverColor: '#a6c2fe',
  inputBg: '#161b26',
  inputBorder: '#2a3347',
  inputTextColor: '#f1f5f9',
});

const THEME_SWATCHES = [
  { id: 'default', label: 'Default', dot: '#2c5df5' },
  { id: 'editorial', label: 'Editorial', dot: '#b83b2a' },
  { id: 'terminal', label: 'Terminal', dot: '#10b981' },
  { id: 'anime', label: 'Anime', dot: '#ff2e88' },
  { id: 'pixel', label: 'Pixel', dot: '#3d5afe' },
  { id: 'brutalist', label: 'Brutalist', dot: '#eab308' },
  { id: 'sketch', label: 'Sketch', dot: '#2457c5' },
  { id: 'neon', label: 'Neon', dot: '#d946ef' },
] as const;

const DENSITY_OPTIONS = [
  { id: '0.9', label: '0.9×', title: 'Compact density (0.9× — 36px controls)' },
  { id: '1', label: '1×', title: 'Default density (1× — 40px controls)' },
  { id: '1.1', label: '1.1×', title: 'Comfortable density (1.1× — 44px controls)' },
] as const;

const FONT_OPTIONS = [
  { id: 'theme', label: 'Auto', title: "Use each theme's default font" },
  { id: 'roboto', label: 'Roboto', title: 'Roboto (FONT_STACKS.roboto)' },
  { id: 'plusJakartaSans', label: 'Jakarta', title: 'Plus Jakarta Sans (FONT_STACKS.plusJakartaSans)' },
  { id: 'dmSans', label: 'DM Sans', title: 'DM Sans (FONT_STACKS.dmSans)' },
  { id: 'ibmPlexSans', label: 'Plex', title: 'IBM Plex Sans (FONT_STACKS.ibmPlexSans)' },
  { id: 'lora', label: 'Lora', title: 'Lora Serif (FONT_STACKS.lora)' },
  { id: 'openDyslexic', label: 'Dyslexic', title: 'OpenDyslexic (FONT_STACKS.openDyslexic)' },
] as const;

function SunSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function resolveScheme(raw: unknown): 'light' | 'dark' {
  if (raw === 'dark') return 'dark';
  if (raw === 'system' && typeof window !== 'undefined') {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

/**
 * Custom inline toolbar (zero dropdowns):
 * - Direct Light / Dark segmented toggle (syncs BOTH Manager shell and Docs/Canvas iframe)
 * - Direct inline Theme colour-dot pills (1 click switches all 8 themes)
 * - Direct inline Density segmented switch (0.9× Compact / 1× Default / 1.1× Comfortable)
 * - Direct inline Font family switch (Auto, Roboto, Jakarta, DM Sans, Plex, Lora, Dyslexic)
 */
function InlinePreviewToolbar() {
  const [globals, updateGlobals] = useGlobals();
  const api = useStorybookApi();

  const scheme = resolveScheme(globals.scheme);
  const currentTheme = (globals.theme as string) || 'default';
  const currentScaling = globals.scaling === '0.9' || globals.scaling === '1.1' ? globals.scaling : '1';
  const currentFont = FONT_OPTIONS.some((f) => f.id === globals.font) ? (globals.font as string) : 'theme';
  const currentDir = globals.dir === 'rtl' ? 'rtl' : 'ltr';

  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.uiManagerScheme = scheme;
    }
    api.setOptions({ theme: scheme === 'dark' ? darkTheme : lightTheme });
  }, [scheme, api]);

  return (
    <div className="ui-tb-root" role="group" aria-label="Preview controls">
      {/* Direct Light / Dark segmented switch */}
      <div className="ui-tb-segment" role="group" aria-label="Colour scheme">
        <button
          type="button"
          className={`ui-tb-seg-btn${scheme === 'light' ? ' is-active' : ''}`}
          aria-pressed={scheme === 'light'}
          onClick={() => updateGlobals({ scheme: 'light' })}
          title="Light mode"
        >
          <SunSvg />
          <span>Light</span>
        </button>
        <button
          type="button"
          className={`ui-tb-seg-btn${scheme === 'dark' ? ' is-active' : ''}`}
          aria-pressed={scheme === 'dark'}
          onClick={() => updateGlobals({ scheme: 'dark' })}
          title="Dark mode"
        >
          <MoonSvg />
          <span>Dark</span>
        </button>
      </div>

      <span className="ui-tb-sep" aria-hidden="true" />

      {/* Direct inline theme swatch bar */}
      <div className="ui-tb-themes" role="group" aria-label="Theme">
        {THEME_SWATCHES.map((t) => {
          const active = currentTheme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`ui-tb-theme-btn${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => updateGlobals({ theme: t.id })}
              title={`Switch to ${t.label} theme`}
            >
              <span className="ui-tb-dot" style={{ background: t.dot }} aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <span className="ui-tb-sep" aria-hidden="true" />

      {/* Direct inline Density switch (0.9× / 1× / 1.1×) */}
      <div className="ui-tb-segment" role="group" aria-label="Density">
        {DENSITY_OPTIONS.map((d) => {
          const active = currentScaling === d.id;
          return (
            <button
              key={d.id}
              type="button"
              className={`ui-tb-density-btn${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => updateGlobals({ scaling: d.id })}
              title={d.title}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      <span className="ui-tb-sep" aria-hidden="true" />

      {/* Direct inline Font family switch */}
      <div className="ui-tb-fonts" role="group" aria-label="Font family">
        <span className="ui-tb-aa-chip" aria-hidden="true">Aa</span>
        {FONT_OPTIONS.map((f) => {
          const active = currentFont === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`ui-tb-font-pill${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => updateGlobals({ font: f.id })}
              title={f.title}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <span className="ui-tb-sep" aria-hidden="true" />

      {/* Direct inline Direction switch (LTR / RTL) */}
      <div className="ui-tb-segment" role="group" aria-label="Direction">
        {(['ltr', 'rtl'] as const).map((d) => {
          const active = currentDir === d;
          return (
            <button
              key={d}
              type="button"
              className={`ui-tb-density-btn${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => updateGlobals({ dir: d })}
              title={d === 'rtl' ? 'Right-to-left direction (dir="rtl")' : 'Left-to-right direction (dir="ltr")'}
            >
              {d.toUpperCase()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

addons.register('ui-library/toolbar', () => {
  addons.add('ui-library/toolbar/controls', {
    title: 'Preview controls',
    type: types.TOOL,
    match: ({ viewMode }) => viewMode === 'story' || viewMode === 'docs',
    render: () => <InlinePreviewToolbar />,
  });
});

addons.setConfig({
  theme: lightTheme,
  showPanel: false,
  toolbar: {
    zoom: { hidden: true },
    eject: { hidden: false },
    copy: { hidden: true },
    fullscreen: { hidden: false },
    'storybook/viewport': { hidden: true },
    'storybook/background': { hidden: true },
    'storybook/outline': { hidden: true },
    'storybook/measure': { hidden: true },
  },
  sidebar: {
    showRoots: true,
    renderLabel: (item) => {
      const tags = (item as { tags?: string[] }).tags;
      const isLeaf = item.type === 'docs' || item.type === 'story' || item.type === 'component';
      const badge = tags?.includes('v04') ? 'v0.4' : tags?.includes('new') ? 'v0.3' : null;
      return isLeaf && badge ? (
        <span className="ui-sb-label">
          <span className="ui-sb-name">{item.name}</span>
          <span className="ui-sb-badge">{badge}</span>
        </span>
      ) : (
        item.name
      );
    },
  },
});
