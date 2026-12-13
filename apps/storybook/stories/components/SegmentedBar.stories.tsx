import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack, Text } from '@chenho1998/ui';
import { SegmentedBar } from '@chenho1998/ui/charts';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Data Display/SegmentedBar', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Illustrative figures for the demo, not real data.
const storage = [
  { label: 'Images', value: 413 },
  { label: 'Video', value: 268 },
  { label: 'Documents', value: 121 },
  { label: 'Backups', value: 74 },
  { label: 'Other', value: 22 },
];
const gb = (v: number) => `${v} GB`;

const disciplines = ['Design', 'Engineering', 'QA'];
const projects = [
  { name: 'Mobile app', parts: [{ label: 'Design', value: 18 }, { label: 'Engineering', value: 52 }, { label: 'QA', value: 12 }] },
  { name: 'Website', parts: [{ label: 'Design', value: 30 }, { label: 'Engineering', value: 24 }, { label: 'QA', value: 6 }] },
  { name: 'Data platform', parts: [{ label: 'Design', value: 4 }, { label: 'Engineering', value: 71 }, { label: 'QA', value: 15 }] },
];

export const Tall: Story = {
  name: 'SegmentedBar',
  render: () => (
    <DemoFrame
      title="Storage used"
      description="One whole split into parts, read at a glance. Each part prints its share where it fits; hover or use the arrow keys for its amount. Use it instead of a donut; to compare the parts with each other, use a horizontal BarChart."
      code={`import { SegmentedBar } from '@chenho1998/ui/charts';
import '@chenho1998/ui/charts.css';

<SegmentedBar label="Storage used, 898 GB" data={storage} valueFormat={(v) => \`\${v} GB\`} />`}
    >
      <SegmentedBar label="Storage used, 898 GB" data={storage} indexLabel="Type" valueFormat={gb} />
    </DemoFrame>
  ),
};

export const Thin: Story = {
  name: 'Thin, beside figures',
  render: () => (
    <DemoFrame
      title="Hours by discipline"
      description={'size="thin" draws an 8px bar with no text, for rows that already give the figures. One legend serves the whole list (here built from the same .ui-chart__legend classes).'}
      code={`<SegmentedBar size="thin" label="Mobile app: hours by discipline" data={parts} />`}
    >
      <Stack gap={4}>
        <ul className="ui-chart__legend" aria-label="Disciplines">
          {disciplines.map((name, i) => (
            <li key={name} className="ui-chart__legend-item" style={{ fontSize: 'var(--ui-text-xs)', color: 'var(--ui-color-text-secondary)' }}>
              <span className="ui-chart__key" data-shape="square" style={{ background: `var(--ui-color-chart-${i + 1})` }} aria-hidden />
              {name}
            </li>
          ))}
        </ul>
        {projects.map((project) => {
          const total = project.parts.reduce((sum, p) => sum + p.value, 0);
          return (
            <Stack key={project.name} gap={2}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text size="sm" weight="medium">{project.name}</Text>
                <Text size="sm" tone="secondary">
                  {project.parts.map((p) => `${p.label} ${p.value}h`).join(' · ')} · {total}h
                </Text>
              </div>
              <SegmentedBar size="thin" label={`${project.name}: hours by discipline`} data={project.parts} valueFormat={(v) => `${v}h`} />
            </Stack>
          );
        })}
      </Stack>
    </DemoFrame>
  ),
};
