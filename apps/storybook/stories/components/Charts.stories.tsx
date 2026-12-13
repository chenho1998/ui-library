import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Badge, BarList, Card, Grid, ProgressCircle, Sparkline, Stack, Stat, Text, type SparklineProps,
} from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const SERIES = [38, 42, 40, 51, 49, 62, 58, 71, 68, 84, 81, 96];

const meta = {
  title: 'Data Display/Charts',
  component: Sparkline,
  tags: ['v04'],
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['accent', 'success', 'warning', 'danger', 'info'],
    },
    height: { control: { type: 'range', min: 24, max: 72, step: 4 } },
    strokeWidth: { control: { type: 'range', min: 1, max: 4, step: 0.5 } },
    fill: { control: 'boolean' },
    showEndDot: { control: 'boolean' },
  },
  args: {
    data: SERIES,
    tone: 'accent',
    width: 220,
    height: 44,
    fill: true,
    showEndDot: true,
    strokeWidth: 2,
    label: '12-month active user growth from 38k to 96k',
  },
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args: SparklineProps) => (
    <DemoFrame
      title="Sparkline playground"
      description="Zero-dependency SVG trend line styled purely through --ui-color-* tokens."
      badge="v0.4"
      maxWidth={680}
    >
      <Sparkline {...args} />
    </DemoFrame>
  ),
};

export const KpiCards: Story = {
  name: 'KPI cards with Sparkline & ProgressCircle',
  parameters: { controls: { disable: true } },
  render: () => (
    <DemoFrame
      title="KPI cards with micro-charts"
      description="Pair Sparkline and ProgressCircle with Stat and Card for compact telemetry dashboards."
      badge="v0.4"
      maxWidth={960}
      code={`<Card>
  <Stack direction="row" justify="between" align="center">
    <Stat label="Monthly recurring revenue" value="RM 96,400" change={18.4} />
    <Sparkline data={[38, 42, 51, 62, 71, 84, 96]} tone="success" />
  </Stack>
</Card>
<ProgressCircle value={84} tone="accent" showValue label="SLA uptime" />`}
    >
      <Grid minChildWidth="260px" gap={4} stretch>
        <Card>
          <Stack direction="row" justify="between" align="center" gap={3}>
            <Stat label="Monthly revenue" value="RM 96.4k" change={18.4} changeLabel="vs last month" />
            <Sparkline data={SERIES} tone="success" width={108} height={40} label="Revenue up 18.4%" />
          </Stack>
        </Card>
        <Card>
          <Stack direction="row" justify="between" align="center" gap={3}>
            <Stat label="Error rate" value="0.14%" change={-32.0} invertTrend changeLabel="p99 healthy" />
            <Sparkline data={[19, 22, 18, 16, 15, 17, 12, 10, 9, 7]} tone="accent" width={108} height={40} label="Errors down 32%" />
          </Stack>
        </Card>
        <Card>
          <Stack direction="row" justify="between" align="center" gap={3}>
            <Stack gap={1}>
              <Text size="xs" tone="secondary" weight="medium">Sprint completion</Text>
              <Text size="2xl" weight="semibold">42 / 50</Text>
              <Badge size="sm" tone="success">On track</Badge>
            </Stack>
            <ProgressCircle value={84} size="lg" tone="success" showValue label="Sprint completion" />
          </Stack>
        </Card>
      </Grid>
    </DemoFrame>
  ),
};

export const RingSizesAndTones: Story = {
  name: 'ProgressCircle sizes & indeterminate',
  parameters: { controls: { disable: true } },
  render: () => (
    <DemoFrame
      title="ProgressCircle tones & states"
      description="Determinate percentage rings across sm / md / lg sizes plus an indeterminate loading spinner."
      maxWidth={720}
      code={`<ProgressCircle value={72} size="sm" label="Small progress" />
<ProgressCircle value={72} size="md" showValue tone="accent" label="Medium progress" />
<ProgressCircle value={92} size="lg" showValue tone="success" label="Large progress" />
<ProgressCircle value={null} size="md" tone="info" label="Syncing" />`}
    >
      <Stack direction="row" gap={5} align="center" wrap>
        <ProgressCircle value={68} size="sm" tone="accent" label="Small progress" />
        <ProgressCircle value={72} size="md" tone="accent" showValue label="Accent progress" />
        <ProgressCircle value={92} size="lg" tone="success" showValue label="Success progress" />
        <ProgressCircle value={45} size="md" tone="warning" showValue label="Warning progress" />
        <ProgressCircle value={24} size="md" tone="danger" showValue label="Danger progress" />
        <ProgressCircle value={null} size="md" tone="info" label="Syncing data" />
      </Stack>
    </DemoFrame>
  ),
};

export const RankedBarList: Story = {
  name: 'BarList breakdown',
  parameters: { controls: { disable: true } },
  render: () => (
    <DemoFrame
      title="BarList categorical breakdown"
      description="Proportional horizontal bars for top routes, referrers, endpoints or regional usage."
      badge="v0.4"
      maxWidth={680}
      code={`<BarList
  items={[
    { name: '/docs/getting-started', value: 18420 },
    { name: '/docs/components/button', value: 12310 },
    { name: '/docs/foundations/tokens', value: 8940 },
  ]}
/>`}
    >
      <BarList
        items={[
          { name: '/docs/getting-started', value: 18420, href: '#getting-started' },
          { name: '/docs/components/button', value: 12310, href: '#button' },
          { name: '/docs/foundations/tokens', value: 8940, href: '#tokens' },
          { name: '/story/theme-builder', value: 6410, href: '#builder' },
        ]}
      />
    </DemoFrame>
  ),
};
