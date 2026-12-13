import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart } from '@chenho1998/ui/charts';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Data Display/BarChart', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Illustrative figures for the demo, not real data.
const revenue = [
  { quarter: 'Q1', apac: 182, emea: 240, americas: 310 },
  { quarter: 'Q2', apac: 205, emea: 228, americas: 335 },
  { quarter: 'Q3', apac: 231, emea: 251, americas: 322 },
  { quarter: 'Q4', apac: 268, emea: 274, americas: 361 },
];
const pages = [
  { page: '/pricing', views: 48210 },
  { page: '/docs/getting-started', views: 36904 },
  { page: '/blog/design-tokens-in-practice', views: 21877 },
  { page: '/changelog', views: 15240 },
  { page: '/careers', views: 6120 },
];
const tickets = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'].map((week, i) => ({
  week,
  email: 120 + i * 6,
  chat: 80 + i * 14,
  phone: 40 - i * 3,
}));

const money = (v: number) => `$${v}K`;

export const Grouped: Story = {
  name: 'BarChart',
  render: () => (
    <DemoFrame
      title="Revenue by region"
      description="Bars sit side by side per quarter, at most 24px thick, with a 2px gap between neighbours and a rounded data end."
      code={`import { BarChart } from '@chenho1998/ui/charts';
import '@chenho1998/ui/charts.css';

<BarChart
  label="Revenue by region, 2026"
  data={revenue}
  index="quarter"
  valueFormat={(v) => \`$\${v}K\`}
  series={[
    { key: 'apac', label: 'APAC' },
    { key: 'emea', label: 'EMEA' },
    { key: 'americas', label: 'Americas' },
  ]}
/>`}
    >
      <BarChart
        label="Revenue by region, 2026"
        data={revenue}
        index="quarter"
        indexLabel="Quarter"
        valueFormat={money}
        series={[
          { key: 'apac', label: 'APAC' },
          { key: 'emea', label: 'EMEA' },
          { key: 'americas', label: 'Americas' },
        ]}
      />
    </DemoFrame>
  ),
};

export const Ranked: Story = {
  name: 'Horizontal, with values',
  render: () => (
    <DemoFrame
      title="Top pages"
      description="horizontal suits long category names (they shorten with an ellipsis; the table has them in full). showValues prints each bar's value at its end."
      code={`<BarChart horizontal showValues label="Page views, last 30 days" data={pages} index="page" series={[{ key: 'views', label: 'Views' }]} />`}
    >
      <BarChart horizontal showValues label="Page views, last 30 days" data={pages} index="page" indexLabel="Page" series={[{ key: 'views', label: 'Views' }]} />
    </DemoFrame>
  ),
};

export const Stacked: Story = {
  name: 'Stacked',
  render: () => (
    <DemoFrame
      title="Support tickets by channel"
      description="stacked piles the series into one bar per week; only the outer segment is rounded and a 2px gap separates the rest. showValues prints the total."
      code={`<BarChart stacked showValues label="Support tickets by channel" data={tickets} index="week" series={[…]} />`}
    >
      <BarChart
        stacked
        showValues
        label="Support tickets by channel"
        data={tickets}
        index="week"
        indexLabel="Week"
        series={[
          { key: 'email', label: 'Email' },
          { key: 'chat', label: 'Chat' },
          { key: 'phone', label: 'Phone' },
        ]}
      />
    </DemoFrame>
  ),
};
