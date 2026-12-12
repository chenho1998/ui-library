import type { Meta, StoryObj } from '@storybook/react-vite';
import { Code, CodeBlock, CopyButton, Grid, Stack, Text } from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const sampleTsx = `import '@chenho1998/ui/styles.css';
import { ThemeProvider, Button, createTheme } from '@chenho1998/ui';

const theme = createTheme({ brand: '#7c3aed', scaling: 0.9 });

export function App() {
  return (
    <ThemeProvider theme={theme} defaultColorScheme="system">
      <Button>Ship release</Button>
    </ThemeProvider>
  );
}`;

const meta = {
  title: 'Data Display/CodeBlock',
  tags: ['v04'],
  component: CodeBlock,
  args: {
    title: 'App.tsx',
    language: 'tsx',
    surface: 'dark',
    showLineNumbers: true,
    highlightLines: [4, 8],
    copyable: true,
    code: sampleTsx,
  },
  argTypes: {
    surface: { control: 'inline-radio', options: ['dark', 'surface'] },
    showLineNumbers: { control: 'boolean' },
    copyable: { control: 'boolean' },
  },
} satisfies Meta<typeof CodeBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <DemoFrame
      title="CodeBlock playground"
      description="Switch between obsidian dark and theme-adaptive surface modes, toggle line numbers, or copy with one click."
      badge="v0.4"
      maxWidth={780}
    >
      <CodeBlock {...args} />
    </DemoFrame>
  ),
};

export const InlineCodeAndCopyButton: Story = {
  name: 'Inline Code & CopyButton',
  parameters: { controls: { disable: true } },
  render: () => (
    <DemoFrame
      title="Inline Code & standalone CopyButton"
      description="Pair inline <Code> tokens in prose with standalone <CopyButton> actions for API keys, CLI commands and share URLs."
      badge="Clipboard · ARIA live"
      maxWidth={780}
      code={`<Text>Import <Code tone="accent">@chenho1998/ui/styles.css</Code> once at the app root.</Text>
<CopyButton value="pnpm add @chenho1998/ui" label="Copy install command" />
<CopyButton value="pk_live_98a7bc65d4" aria-label="Copy API key" />`}
    >
      <Stack gap={4}>
        <Text size="sm">
          Import <Code tone="accent">@chenho1998/ui/styles.css</Code> once at the root, then wrap your tree in{' '}
          <Code>{'<ThemeProvider>'}</Code>.
        </Text>
        <Grid minChildWidth="260px" gap={4} stretch>
          <CodeBlock
            surface="surface"
            language="bash"
            title="Terminal"
            code="pnpm add @chenho1998/ui @chenho1998/icons"
          />
          <Stack gap={2} justify="center">
            <Text size="xs" weight="semibold" tone="secondary">Standalone CopyButton variants</Text>
            <Stack direction="row" gap={2} align="center" wrap>
              <CopyButton value="pnpm add @chenho1998/ui" label="Copy command" variant="solid" tone="accent" />
              <CopyButton value="https://chenho1998.github.io/ui-library/" label="Copy URL" variant="outline" />
              <CopyButton value="pk_live_98a7bc65d4" aria-label="Copy API key" />
            </Stack>
          </Stack>
        </Grid>
      </Stack>
    </DemoFrame>
  ),
};
