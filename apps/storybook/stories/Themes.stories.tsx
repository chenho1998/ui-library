import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Alert, Badge, Button, Card, Heading, Progress, Stack, Switch, Text, TextField, ThemeProvider, animeTheme, brutalistTheme,
  editorialTheme, neonTheme, pixelTheme, sketchTheme, terminalTheme, withFont, withScaling, type ColorScheme, type Theme,
} from '@chenho1998/ui';
import { resolveStorybookScaling, resolveStorybookTheme, storybookFonts } from './themeConfig';

const meta = {
  title: 'Getting Started/Themes',
  tags: ['!autodocs', 'dev'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    a11y: { test: 'off' },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Each theme is a personality: the same components, a different voice.
const themes: Array<{ name: string; tag: string; persona: string; traits: string; theme?: Theme; code: string }> = [
  { name: 'Default', tag: 'System', persona: 'The Professional', traits: 'Calm · Reliable · Intelligent', code: '<ThemeProvider>' },
  { name: 'Editorial', tag: 'Broadsheet', persona: 'The Intellectual', traits: 'Elegant · Witty · Thoughtful', theme: editorialTheme, code: 'theme={editorialTheme}' },
  { name: 'Terminal', tag: 'CRT console', persona: 'The Operator', traits: 'Logical · Efficient · Technical', theme: terminalTheme, code: 'theme={terminalTheme}' },
  { name: 'Anime', tag: 'Cel-shaded', persona: 'The Cheerful Companion', traits: 'Cute · Expressive · Encouraging', theme: animeTheme, code: 'theme={animeTheme}' },
  { name: 'Pixel', tag: '8-bit', persona: 'Game Master', traits: 'Playful · Adventurous · Competitive', theme: pixelTheme, code: 'theme={pixelTheme}' },
  { name: 'Brutalist', tag: 'Neo-brutalist', persona: 'The Provocateur', traits: 'Bold · Blunt · Fearless', theme: brutalistTheme, code: 'theme={brutalistTheme}' },
  { name: 'Sketch', tag: 'Hand-drawn', persona: 'The Thoughtful Teacher', traits: 'Curious · Warm · Creative', theme: sketchTheme, code: 'theme={sketchTheme}' },
  { name: 'Neon', tag: 'Synthwave', persona: 'The Cyberpunk Maverick', traits: 'Mysterious · Cool · Futuristic', theme: neonTheme, code: 'theme={neonTheme}' },
];

const densities = [
  { label: 'Compact', scaling: 0.9, note: '36 px controls' },
  { label: 'Default', scaling: 1, note: '40 px controls' },
  { label: 'Comfortable', scaling: 1.1, note: '44 px controls' },
];

function Sample({ name, tag, persona, traits, code }: { name: string; tag: string; persona: string; traits: string; code: string }) {
  return (
    <Card variant="outline" style={{ height: '100%' }}>
      <Stack gap={3}>
        <Stack direction="row" justify="between" align="center" gap={2}>
          <Heading level={3} size="lg">{name}</Heading>
          <Badge tone="accent" size="sm">{tag}</Badge>
        </Stack>
        <Stack gap={0}>
          <Text weight="semibold" style={{ color: 'var(--ui-color-accent-text)' }}>{persona}</Text>
          <Text size="xs" tone="secondary">{traits}</Text>
        </Stack>
        <code
          style={{
            display: 'block',
            padding: '5px 8px',
            borderRadius: 6,
            background: 'var(--ui-color-surface-subtle)',
            border: '1px solid var(--ui-color-border)',
            fontFamily: 'var(--ui-font-mono)',
            fontSize: 11,
            color: 'var(--ui-color-text-secondary)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {code}
        </code>
        <TextField label="Project name" defaultValue="Website redesign" />
        <Switch label="Notify the team" defaultChecked />
        <Progress label="Upload" value={64} showValue />
        <Alert tone="success" title="Saved">All changes are live.</Alert>
        <Stack direction="row" gap={2}>
          <Button size="sm">Publish</Button>
          <Button size="sm" variant="outline" tone="neutral">Preview</Button>
        </Stack>
      </Stack>
    </Card>
  );
}

/** Every theme restyles every component; the app changes only the `theme` prop. Use the Scheme toolbar for dark mode. */
export const Gallery: Story = {
  name: 'Themes',
  render: (_args, { globals }) => {
    const scheme = (globals.scheme as ColorScheme) ?? 'light';
    const scaling = resolveStorybookScaling(globals.scaling);
    const fontSpec = storybookFonts[String(globals.font ?? 'theme')];
    const activeToolbarTheme = resolveStorybookTheme(globals.theme, globals.font);
    return (
      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '20px 28px',
            borderBottom: '1px solid var(--ui-color-border)',
            background: 'var(--ui-color-surface-subtle)',
          }}
        >
          <Stack gap={1}>
            <Heading level={1} size="xl">One component library. Eight distinct personalities.</Heading>
            <Text size="sm" tone="secondary">
              Same components, completely different vibes: every theme restyles all 63 components from a single <code>ThemeProvider</code> prop.
              Switch the Scheme toolbar to compare light and dark modes.
            </Text>
          </Stack>
          <Stack direction="row" gap={2}>
            <Badge tone="accent">8 themes</Badge>
            <Badge tone="neutral" variant="outline">{scheme} mode</Badge>
            <Badge tone="success" variant="outline">WCAG AA</Badge>
          </Stack>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(max(265px, 25%), 1fr))',
          }}
        >
          {themes.map(({ name, tag, persona, traits, theme, code }) => {
            const withSelectedFont = fontSpec
              ? withFont(theme, fontSpec.stack, fontSpec.displayWeight !== undefined ? { displayWeight: fontSpec.displayWeight } : undefined)
              : theme;
            const resolvedCardTheme = scaling !== 1 ? withScaling(withSelectedFont, scaling) : withSelectedFont;
            return (
              <ThemeProvider
                key={name}
                theme={resolvedCardTheme}
                colorScheme={scheme}
                style={{
                  padding: 20,
                  borderInlineEnd: '1px solid var(--ui-color-border)',
                  borderBlockEnd: '1px solid var(--ui-color-border)',
                }}
              >
                <Sample name={name} tag={tag} persona={persona} traits={traits} code={code} />
              </ThemeProvider>
            );
          })}
        </div>
        <section style={{ padding: '24px 28px 28px', borderBottom: '1px solid var(--ui-color-border)' }} aria-labelledby="density-heading">
          <Stack gap={1} style={{ marginBottom: 16 }}>
            <Heading level={2} size="lg" id="density-heading">Density</Heading>
            <Text size="sm" tone="secondary">
              <code>createTheme({'{'} scaling {'}'})</code> scales spacing, control heights, icons and type together. It works with any theme.
            </Text>
          </Stack>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {densities.map(({ label, scaling: cardScaling, note }) => (
              <ThemeProvider key={label} theme={withScaling(activeToolbarTheme, cardScaling)} colorScheme={scheme} style={{ background: 'transparent' }}>
                <Card variant="outline">
                  <Stack gap={3}>
                    <Stack direction="row" justify="between" align="center" gap={2}>
                      <Heading level={3} size="md">{label}</Heading>
                      <Badge tone="neutral" size="sm">scaling: {cardScaling} · {note}</Badge>
                    </Stack>
                    <TextField label="Workspace" defaultValue="Acme Design" />
                    <Switch label="Weekly digest" />
                    <Stack direction="row" gap={2}>
                      <Button size="md">Save</Button>
                      <Button size="md" variant="outline" tone="neutral">Cancel</Button>
                    </Stack>
                  </Stack>
                </Card>
              </ThemeProvider>
            ))}
          </div>
        </section>
      </div>
    );
  },
};
