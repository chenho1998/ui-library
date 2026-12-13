import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Badge, Button, Dialog, Grid, Stack, Text, TextField, useClipboard, useDebouncedValue, useDisclosure, useMediaQuery,
} from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Overlays & Utilities/Hooks', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const fruits = ['Durian', 'Mangosteen', 'Rambutan', 'Jackfruit', 'Longan', 'Pomelo', 'Starfruit', 'Papaya'];

export const Hooks: Story = {
  render: function Render() {
    const dialog = useDisclosure();
    const wide = useMediaQuery('(min-width: 900px)');
    const clipboard = useClipboard({ timeout: 1500 });
    const [query, setQuery] = React.useState('');
    const debounced = useDebouncedValue(query, 300);
    const matches = fruits.filter((f) => f.toLowerCase().includes(debounced.toLowerCase()));

    return (
      <DemoFrame
        title="State hooks"
        description="Small hooks for state every app needs: open/closed, media queries, the clipboard and debounced input."
        code={`const dialog = useDisclosure();
<Dialog open={dialog.open} onOpenChange={dialog.setOpen}>…</Dialog>

const wide = useMediaQuery('(min-width: 900px)');
const { copy, copied } = useClipboard({ timeout: 1500 });
const search = useDebouncedValue(query, 300);`}
      >
        <Grid minChildWidth="240px" gap={6}>
          <Stack gap={2}>
            <Text weight="semibold">useDisclosure</Text>
            <Button variant="outline" tone="neutral" onClick={dialog.show}>Open dialog</Button>
            <Dialog open={dialog.open} onOpenChange={dialog.setOpen}>
              <Dialog.Content>
                <Dialog.Title>Opened with useDisclosure</Dialog.Title>
                <Dialog.Description>Escape, the close button or Done all call setOpen(false).</Dialog.Description>
                <Dialog.Footer>
                  <Button onClick={dialog.hide}>Done</Button>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog>
          </Stack>

          <Stack gap={2}>
            <Text weight="semibold">useMediaQuery</Text>
            <Text size="sm">
              Viewport is <Badge tone={wide ? 'accent' : 'neutral'}>{wide ? 'at least 900 px' : 'under 900 px'}</Badge>
            </Text>
          </Stack>

          <Stack gap={2}>
            <Text weight="semibold">useClipboard</Text>
            <Button variant="outline" tone="neutral" onClick={() => void clipboard.copy('pnpm add @chenho1998/ui')}>
              {clipboard.copied ? 'Copied' : 'Copy install command'}
            </Button>
            {clipboard.error ? <Text size="xs" tone="danger">{clipboard.error.message}</Text> : null}
          </Stack>

          <Stack gap={2}>
            <Text weight="semibold">useDebouncedValue</Text>
            <TextField label="Search fruit" value={query} onChange={(e) => setQuery(e.target.value)} hint="Filters 300 ms after you stop typing." />
            <Text size="sm" tone="secondary">{matches.length ? matches.join(', ') : 'No matches'}</Text>
          </Stack>
        </Grid>
      </DemoFrame>
    );
  },
};
