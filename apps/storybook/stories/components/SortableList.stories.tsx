import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, Badge, Button, SortableList, Stack, Switch, Text } from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Data Display/SortableList', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface Task {
  id: string;
  title: string;
  owner: string;
  tag: string;
  tone: 'accent' | 'success' | 'warning' | 'info';
}

const backlog: Task[] = [
  { id: 'brief', title: 'Write the launch brief', owner: 'Aisha Rahman', tag: 'Docs', tone: 'info' },
  { id: 'designs', title: 'Review onboarding designs', owner: 'Wei Ling Tan', tag: 'Design', tone: 'accent' },
  { id: 'billing', title: 'Fix the billing webhook retry', owner: 'Ravi Kumar', tag: 'Bug', tone: 'warning' },
  { id: 'metrics', title: 'Add weekly active users chart', owner: 'Farah Nadia', tag: 'Feature', tone: 'success' },
  { id: 'ship', title: 'Ship 2.4 to the app stores', owner: 'Daniel Lim', tag: 'Release', tone: 'accent' },
];

/** Drag by the handle, or use the keyboard: Space picks up, arrows move, Space drops, Escape cancels. */
export const Backlog: Story = {
  name: 'SortableList',
  render: function Render() {
    const [items, setItems] = React.useState(backlog);
    const [last, setLast] = React.useState('');
    const [disabled, setDisabled] = React.useState(false);
    return (
      <DemoFrame
        title="Prioritise the backlog"
        description="Drag a row by its handle. With the keyboard, focus a handle, press Space to pick the row up, move it with the arrow keys (Home and End jump to the ends), then Space to drop or Escape to cancel. Screen readers hear each step."
        badge="Drag · Keyboard"
        maxWidth={720}
        code={`<SortableList
  aria-label="Backlog"
  items={items}
  getKey={(t) => t.id}
  getLabel={(t) => t.title}
  renderItem={(t) => <TaskRow task={t} />}
  onReorder={(next) => setItems(next)}
/>`}
        actions={
          <Button size="sm" variant="ghost" tone="neutral" onClick={() => { setItems(backlog); setLast(''); }}>
            Reset
          </Button>
        }
      >
        <Stack gap={4}>
          <SortableList
            aria-label="Backlog"
            items={items}
            getKey={(t) => t.id}
            getLabel={(t) => t.title}
            disabled={disabled}
            onReorder={(next, move) => {
              setItems(next);
              setLast(`Moved "${next[move.to]!.title}" from ${move.from + 1} to ${move.to + 1}.`);
            }}
            renderItem={(t, index) => (
              <Stack direction="row" gap={3} align="center">
                <Text size="sm" tone="secondary" style={{ width: '1.5em', fontVariantNumeric: 'tabular-nums' }}>{index + 1}</Text>
                <Text size="sm" style={{ flex: 1, minWidth: 0 }}>{t.title}</Text>
                <Badge size="sm" tone={t.tone}>{t.tag}</Badge>
                <Avatar name={t.owner} size="xs" />
              </Stack>
            )}
          />
          <Stack direction="row" gap={4} align="center" justify="between" wrap>
            <Text size="sm" tone="secondary">{last || 'No moves yet.'}</Text>
            <Switch label="Disabled" checked={disabled} onCheckedChange={setDisabled} />
          </Stack>
        </Stack>
      </DemoFrame>
    );
  },
};
