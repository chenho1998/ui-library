import type { Meta, StoryObj } from '@storybook/react-vite';
import { AreaChart, LineChart } from '@chenho1998/ui/charts';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Data Display/LineChart', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Illustrative figures for the demo, not real data.
const users = MONTHS.map((month, i) => ({
  month,
  active: Math.round(18000 + i * 2100 + Math.sin(i / 1.6) * 2600),
  returning: Math.round(9000 + i * 1300 + Math.cos(i / 2) * 1500),
}));
const signups = Array.from({ length: 30 }, (_, i) => ({
  day: `Nov ${i + 1}`,
  signups: Math.round(140 + i * 3 + Math.sin(i / 2.2) * 38 + (i % 7 === 5 || i % 7 === 6 ? -45 : 0)),
}));
const traffic = MONTHS.slice(0, 8).map((month, i) => ({
  month,
  search: 4200 + i * 380,
  direct: 2600 + i * 150 + (i % 3) * 120,
  referral: 1100 + i * 90,
}));

export const Lines: Story = {
  name: 'LineChart',
  render: () => (
    <DemoFrame
      title="Monthly users"
      description="Hover the chart, or Tab to it and use the arrow keys, to read both series at a month. The Table button shows every value; screen readers get the same table either way."
      code={`import { LineChart } from '@chenho1998/ui/charts';
import '@chenho1998/ui/charts.css';

<LineChart
  label="Active and returning users, 2026"
  data={users}
  index="month"
  series={[
    { key: 'active', label: 'Active' },
    { key: 'returning', label: 'Returning' },
  ]}
/>`}
    >
      <LineChart
        label="Active and returning users, 2026"
        data={users}
        index="month"
        indexLabel="Month"
        series={[
          { key: 'active', label: 'Active' },
          { key: 'returning', label: 'Returning' },
        ]}
      />
    </DemoFrame>
  ),
};

export const Area: Story = {
  name: 'AreaChart',
  render: () => (
    <DemoFrame
      title="Sign-ups per day"
      description="One series has no legend: the title says what it is. With 30 points the axis labels thin out so they never overlap."
      code={`<AreaChart label="Sign-ups per day, November" data={signups} index="day" series={[{ key: 'signups', label: 'Sign-ups' }]} />`}
    >
      <AreaChart label="Sign-ups per day, November" data={signups} index="day" indexLabel="Day" series={[{ key: 'signups', label: 'Sign-ups' }]} height={200} />
    </DemoFrame>
  ),
};

export const StackedArea: Story = {
  name: 'Stacked AreaChart',
  render: () => (
    <DemoFrame
      title="Visits by source"
      description="stacked adds the series up, so the top edge is total visits; the tooltip still reads each source's own number."
      code={`<AreaChart
  stacked
  label="Visits by source"
  data={traffic}
  index="month"
  series={[
    { key: 'search', label: 'Search' },
    { key: 'direct', label: 'Direct' },
    { key: 'referral', label: 'Referral' },
  ]}
/>`}
    >
      <AreaChart
        stacked
        label="Visits by source"
        data={traffic}
        index="month"
        indexLabel="Month"
        series={[
          { key: 'search', label: 'Search' },
          { key: 'direct', label: 'Direct' },
          { key: 'referral', label: 'Referral' },
        ]}
      />
    </DemoFrame>
  ),
};
