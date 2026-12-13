import type { Meta, StoryObj } from '@storybook/react-vite';
import { AspectRatio, Grid, Stack, Text } from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Navigation & Layout/AspectRatio', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Scene({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <rect width="160" height="90" fill="var(--ui-color-accent-subtle)" />
      <circle cx="122" cy="26" r="12" fill="var(--ui-color-warning)" />
      <path d="M0 90 50 38l26 26 22-18 62 44z" fill="var(--ui-color-accent)" />
    </svg>
  );
}

export const Ratios: Story = {
  name: 'AspectRatio',
  render: () => (
    <DemoFrame
      title="Media at a fixed ratio"
      description="The box keeps its width-to-height ratio as the layout resizes; images, video, iframes and SVGs fill it and are cropped to fit."
      code={`<AspectRatio ratio={16 / 9}>
  <img src="/cover.jpg" alt="Team offsite in Langkawi" />
</AspectRatio>`}
    >
      <Grid minChildWidth="180px" gap={5}>
        {[
          { ratio: 16 / 9, label: '16 / 9' },
          { ratio: 4 / 3, label: '4 / 3' },
          { ratio: 1, label: '1 (square)' },
        ].map(({ ratio, label }) => (
          <Stack key={label} gap={2}>
            <AspectRatio ratio={ratio} style={{ borderRadius: 'var(--ui-radius-md)' }}>
              <Scene label={`Mountain scene at ${label}`} />
            </AspectRatio>
            <Text size="xs" tone="secondary">ratio={label}</Text>
          </Stack>
        ))}
      </Grid>
    </DemoFrame>
  ),
};
