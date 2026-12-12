import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { contrast, generatePalette } from '@chenho1998/tokens';
import {
  Alert, Avatar, Badge, Card, Code, CodeBlock, ColorPicker, DropdownMenu, FONT_STACKS, Grid, Heading,
  LOCALES, MoonIcon, Pagination, PasswordField, ProgressCircle, SegmentedControl, Sparkline, SplitButton, Stack, Stat,
  SunIcon, Tabs, TagInput, Text, ThemeProvider, createTheme, useTheme, withFont, type ColorScheme, type Direction,
  type LocaleKey,
} from '@chenho1998/ui';

const meta = {
  title: 'Getting Started/Theme Builder',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
  tags: ['!autodocs', 'dev', 'v04'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const RADIUS_PRESETS = {
  sharp: { sm: '0px', md: '0px', lg: '0px', xl: '0px' },
  default: { sm: '6px', md: '8px', lg: '12px', xl: '16px' },
  soft: { sm: '8px', md: '12px', lg: '18px', xl: '24px' },
  pill: { sm: '8px', md: '12px', lg: '18px', xl: '24px' },
} as const;

type RadiusKey = keyof typeof RADIUS_PRESETS;
type FontChoice = 'default' | 'roboto' | 'plusJakartaSans' | 'dmSans' | 'ibmPlexSans' | 'lora';

export const Builder: Story = {
  name: 'Theme Builder',
  render: function Render() {
    const outerTheme = useTheme();
    const [brand, setBrand] = React.useState('#6366f1');
    const [neutral, setNeutral] = React.useState('#64748b');
    const [radiusKey, setRadiusKey] = React.useState<RadiusKey>('default');
    const [scaling, setScaling] = React.useState<'0.9' | '1' | '1.1'>('1');
    const [fontKey, setFontKey] = React.useState<FontChoice>('roboto');
    const [localeKey, setLocaleKey] = React.useState<LocaleKey>('en');
    const [dir, setDir] = React.useState<Direction>('ltr');
    const [stageSchemeOverride, setStageSchemeOverride] = React.useState<{ base: 'light' | 'dark'; value: ColorScheme } | null>(null);
    const [exportTab, setExportTab] = React.useState('ts');
    const [page, setPage] = React.useState(2);
    const [pageSize, setPageSize] = React.useState(20);
    const stageScheme: ColorScheme =
      stageSchemeOverride?.base === outerTheme.resolvedColorScheme
        ? stageSchemeOverride.value
        : outerTheme.resolvedColorScheme;

    const customTheme = React.useMemo(() => {
      const base = createTheme({
        brand,
        neutral,
        scaling: Number(scaling),
        tokens: { radius: RADIUS_PRESETS[radiusKey] },
        components: radiusKey === 'pill' ? { 'button-radius': '9999px', 'input-radius': '9999px' } : undefined,
      });
      return fontKey === 'default' ? base : withFont(base, FONT_STACKS[fontKey]);
    }, [brand, neutral, radiusKey, scaling, fontKey]);

    const brandScale = React.useMemo(() => generatePalette(brand), [brand]);
    const accentContrast = React.useMemo(
      () => contrast('#ffffff', brandScale['600'] ?? brand).toFixed(2),
      [brandScale, brand],
    );

    const tsSnippet = `import '@chenho1998/ui/core.css';
import { ThemeProvider, createTheme${fontKey !== 'default' ? ', withFont, FONT_STACKS' : ''}${localeKey !== 'en' ? ', LOCALES' : ''} } from '@chenho1998/ui';

const baseTheme = createTheme({
  brand: '${brand}',
  neutral: '${neutral}',${scaling !== '1' ? `\n  scaling: ${scaling},` : ''}
  tokens: { radius: ${JSON.stringify(RADIUS_PRESETS[radiusKey])} },${radiusKey === 'pill' ? `\n  components: { 'button-radius': '9999px', 'input-radius': '9999px' },` : ''}
});${fontKey !== 'default' ? `\nconst theme = withFont(baseTheme, FONT_STACKS.${fontKey});` : ''}

export function AppRoot({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={${fontKey !== 'default' ? 'theme' : 'baseTheme'}}${localeKey !== 'en' ? ` locale={LOCALES.${localeKey}}` : ''}${dir === 'rtl' ? ' dir="rtl"' : ''}>
      {children}
    </ThemeProvider>
  );
}`;

    const cssSnippet = `/* Generated OKLCH brand scale for ${brand} */
:root {
  --ui-brand-50: ${brandScale['50']};
  --ui-brand-500: ${brandScale['500']};
  --ui-brand-600: ${brandScale['600']};
  --ui-brand-700: ${brandScale['700']};
  --ui-radius-md: ${RADIUS_PRESETS[radiusKey].md};
  --ui-radius-lg: ${RADIUS_PRESETS[radiusKey].lg};${radiusKey === 'pill' ? '\n  --ui-button-radius: 9999px;\n  --ui-input-radius: 9999px;' : ''}
}`;

    const tailwindSnippet = `/* app.css — Tailwind CSS v4 + @chenho1998/tokens */
@import "tailwindcss";
@import "@chenho1998/ui/core.css";
@import "@chenho1998/tokens/tailwind.css";

/* Use semantic token utilities anywhere:
   bg-ui-accent text-ui-text-on-accent rounded-ui-md shadow-ui-sm */`;

    return (
      <div style={{ padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
        <Stack gap={6}>
          <Stack gap={2}>
            <Stack direction="row" gap={2} align="center" wrap>
              <Badge tone="accent" variant="solid" size="sm">v0.4 Studio</Badge>
              <Badge tone="neutral" variant="outline" size="sm">OKLCH Palette Generator</Badge>
              <Badge tone="success" variant="subtle" size="sm">Contrast {accentContrast}:1 on Brand 600</Badge>
            </Stack>
            <Heading level={1} size="3xl">Interactive Theme Builder</Heading>
            <Text tone="secondary" style={{ maxWidth: 720 }}>
              Customize brand and neutral OKLCH seed colours, corner radius, density, typography, locale packs and
              writing direction — then copy the generated TypeScript, CSS or Tailwind v4 configuration.
            </Text>
          </Stack>

          <Grid minChildWidth="340px" gap={6} stretch style={{ alignItems: 'start' }}>
            {/* Controls Column */}
            <Card>
              <Stack gap={4}>
                <Heading level={2} size="lg">1. Design Tokens &amp; Locale</Heading>
                <Grid minChildWidth="160px" gap={3} stretch>
                  <ColorPicker label="Brand seed colour" value={brand} onValueChange={setBrand} />
                  <ColorPicker label="Neutral seed colour" value={neutral} onValueChange={setNeutral} />
                </Grid>

                <Stack gap={1}>
                  <Text size="sm" weight="medium">Corner radius</Text>
                  <SegmentedControl
                    size="sm"
                    fullWidth
                    aria-label="Corner radius"
                    value={radiusKey}
                    onValueChange={(v) => setRadiusKey(v as RadiusKey)}
                    items={[
                      { value: 'sharp', label: 'Sharp' },
                      { value: 'default', label: 'Default' },
                      { value: 'soft', label: 'Soft' },
                      { value: 'pill', label: 'Pill' },
                    ]}
                  />
                </Stack>

                <Grid minChildWidth="150px" gap={3} stretch>
                  <Stack gap={1}>
                    <Text size="sm" weight="medium">Density scaling</Text>
                    <SegmentedControl
                      size="sm"
                      fullWidth
                      aria-label="Density scaling"
                      value={scaling}
                      onValueChange={(v) => setScaling(v as '0.9' | '1' | '1.1')}
                      items={[
                        { value: '0.9', label: '0.9×' },
                        { value: '1', label: '1×' },
                        { value: '1.1', label: '1.1×' },
                      ]}
                    />
                  </Stack>
                  <Stack gap={1}>
                    <Text size="sm" weight="medium">Direction</Text>
                    <SegmentedControl
                      size="sm"
                      fullWidth
                      aria-label="Direction"
                      value={dir}
                      onValueChange={(v) => setDir(v as Direction)}
                      items={[
                        { value: 'ltr', label: 'LTR' },
                        { value: 'rtl', label: 'RTL' },
                      ]}
                    />
                  </Stack>
                </Grid>

                <Stack gap={1}>
                  <Stack direction="row" justify="between" align="center">
                    <Text size="sm" weight="medium">Font family</Text>
                    <Code>FONT_STACKS</Code>
                  </Stack>
                  <SegmentedControl
                    size="sm"
                    fullWidth
                    aria-label="Font family"
                    value={fontKey}
                    onValueChange={(v) => setFontKey(v as FontChoice)}
                    items={[
                      { value: 'default', label: 'Inter' },
                      { value: 'roboto', label: 'Roboto' },
                      { value: 'plusJakartaSans', label: 'Jakarta' },
                      { value: 'dmSans', label: 'DM' },
                      { value: 'lora', label: 'Lora' },
                    ]}
                  />
                </Stack>

                <Stack gap={1}>
                  <Stack direction="row" justify="between" align="center">
                    <Text size="sm" weight="medium">Built-in locale</Text>
                    <Code>LOCALES</Code>
                  </Stack>
                  <SegmentedControl
                    size="sm"
                    fullWidth
                    aria-label="Built-in locale"
                    value={localeKey}
                    onValueChange={(v) => {
                      const next = v as LocaleKey;
                      setLocaleKey(next);
                      setDir(next === 'ar' ? 'rtl' : 'ltr');
                    }}
                    items={[
                      { value: 'en', label: 'EN' },
                      { value: 'zh', label: '中文' },
                      { value: 'ja', label: '日本語' },
                      { value: 'es', label: 'ES' },
                      { value: 'ar', label: 'العربية' },
                    ]}
                  />
                </Stack>
              </Stack>
            </Card>

            {/* Live Preview Stage */}
            <ThemeProvider
              theme={customTheme}
              colorScheme={stageScheme}
              locale={LOCALES[localeKey]}
              dir={dir}
              style={{
                borderRadius: 'var(--ui-radius-xl)',
                border: '1px solid var(--ui-color-border)',
                padding: 24,
              }}
            >
              <Stack gap={5}>
                <Stack direction="row" justify="between" align="center" gap={3} wrap>
                  <Stack direction="row" gap={3} align="center">
                    <Avatar name="Aisha Rahman" status="online" />
                    <Stack gap={0}>
                      <Text weight="semibold">Live Preview Stage</Text>
                      <Text size="xs" tone="secondary">
                        {stageScheme === 'dark' ? 'Dark' : 'Light'} · {localeKey.toUpperCase()} · {dir.toUpperCase()} · {scaling}×
                      </Text>
                    </Stack>
                  </Stack>
                  <Stack direction="row" gap={2} align="center">
                    <SplitButton
                      size="sm"
                      onClick={() =>
                        setStageSchemeOverride({
                          base: outerTheme.resolvedColorScheme,
                          value: stageScheme === 'dark' ? 'light' : 'dark',
                        })
                      }
                      startIcon={stageScheme === 'dark' ? <SunIcon size={14} /> : <MoonIcon size={14} />}
                      menu={
                        <>
                          <DropdownMenu.Item onSelect={() => setExportTab('ts')}>Export TypeScript</DropdownMenu.Item>
                          <DropdownMenu.Item onSelect={() => setExportTab('css')}>Export CSS variables</DropdownMenu.Item>
                          <DropdownMenu.Item onSelect={() => setExportTab('tw')}>Export Tailwind v4</DropdownMenu.Item>
                        </>
                      }
                    >
                      {stageScheme === 'dark' ? 'Light stage' : 'Dark stage'}
                    </SplitButton>
                  </Stack>
                </Stack>

                <Grid minChildWidth="200px" gap={3} stretch>
                  <Card padding="sm">
                    <Stack direction="row" justify="between" align="center" gap={2}>
                      <Stat label="Conversion" value="4.82%" change={14.2} />
                      <Sparkline data={[24, 29, 27, 35, 38, 44, 52]} tone="accent" width={88} height={34} />
                    </Stack>
                  </Card>
                  <Card padding="sm">
                    <Stack direction="row" justify="between" align="center" gap={2}>
                      <Stack gap={1}>
                        <Text size="xs" tone="secondary">Token budget</Text>
                        <Text size="xl" weight="semibold">85%</Text>
                      </Stack>
                      <ProgressCircle value={85} size="md" showValue tone="success" label="Token budget" />
                    </Stack>
                  </Card>
                </Grid>

                <Grid minChildWidth="220px" gap={3} stretch>
                  <PasswordField label="API secret" defaultValue="Sup3r$ecureKey!" showStrength />
                  <TagInput label="Design tokens" defaultValue={['OKLCH', 'RTL', 'Tailwind v4']} />
                </Grid>

                <Pagination
                  page={page}
                  onPageChange={setPage}
                  siblingCount={0}
                  totalItems={248}
                  pageSize={pageSize}
                  pageSizeOptions={[10, 20, 50]}
                  onPageSizeChange={setPageSize}
                />
              </Stack>
            </ThemeProvider>
          </Grid>

          {/* Code Export Section */}
          <Card>
            <Tabs value={exportTab} onValueChange={setExportTab}>
              <Tabs.List aria-label="Theme export format">
                <Tabs.Trigger value="ts" badge="Recommended">TypeScript (createTheme)</Tabs.Trigger>
                <Tabs.Trigger value="css">CSS Custom Properties</Tabs.Trigger>
                <Tabs.Trigger value="tw" badge="v0.4">Tailwind CSS v4</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="ts">
                <CodeBlock language="tsx" title="theme.tsx" code={tsSnippet} showLineNumbers />
              </Tabs.Content>
              <Tabs.Content value="css">
                <CodeBlock language="css" title="tokens-override.css" code={cssSnippet} showLineNumbers />
              </Tabs.Content>
              <Tabs.Content value="tw">
                <Stack gap={3}>
                  <Alert tone="info" variant="outline" title="Zero-duplication Tailwind v4 bridge">
                    Import <Code>@chenho1998/tokens/tailwind.css</Code> to expose every <Code>--ui-*</Code> variable as native Tailwind utilities.
                  </Alert>
                  <CodeBlock language="css" title="app.css" code={tailwindSnippet} showLineNumbers />
                </Stack>
              </Tabs.Content>
            </Tabs>
          </Card>
        </Stack>
      </div>
    );
  },
};
