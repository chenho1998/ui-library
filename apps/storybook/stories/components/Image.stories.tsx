import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, Grid, Image, Stack, Text } from '@chenho1998/ui';
import { RefreshIcon } from '@chenho1998/icons';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Data Display/Image', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Relative paths, so they resolve under the Pages base path as well as at the root.
const TRIPS = [
  { src: 'images/harbour.svg', alt: 'Sailing boat in a harbour at sunset', title: 'Langkawi', meta: '4 nights · from RM 1,280' },
  { src: 'images/forest.svg', alt: 'Path through pine forest below green hills', title: 'Cameron Highlands', meta: '3 nights · from RM 860' },
  { src: 'images/dunes.svg', alt: 'Desert dunes under an evening sky', title: 'Wadi Rum', meta: '5 nights · from RM 3,450' },
];

/** Trip cards with cover pictures. Reload fetches the pictures again, so the skeleton shows while they load. */
export const Gallery: Story = {
  name: 'Image',
  render: function Render() {
    const [round, setRound] = React.useState(0);
    return (
      <DemoFrame
        title="Pictures that hold their space"
        description="With a ratio, the frame keeps its size while the picture loads, so nothing below it jumps; a skeleton pulses until the picture fades in. On a fast connection the skeleton barely shows; throttle the network in dev tools and press Reload to watch it."
        badge="Media"
        actions={
          <Button size="sm" variant="outline" tone="neutral" startIcon={<RefreshIcon size="sm" />} onClick={() => setRound((n) => n + 1)}>
            Reload
          </Button>
        }
        code={`<Card padding="none">
  <Image src={trip.cover} alt={trip.coverAlt} ratio={4 / 3} radius="none" loading="lazy" />
  <Card.Body>…</Card.Body>
</Card>`}
      >
        <Grid minChildWidth="240px" gap={4}>
          {TRIPS.map((trip) => (
            <Card key={trip.title} padding="none" style={{ overflow: 'hidden' }}>
              <Image src={`${trip.src}?v=${round}`} alt={trip.alt} ratio={4 / 3} radius="none" loading="lazy" />
              <Card.Body style={{ padding: '0 var(--ui-space-4) var(--ui-space-4)' }}>
                <Stack gap={1}>
                  <Text weight="semibold">{trip.title}</Text>
                  <Text size="sm" tone="secondary">{trip.meta}</Text>
                </Stack>
              </Card.Body>
            </Card>
          ))}
        </Grid>
      </DemoFrame>
    );
  },
};

function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Stack gap={2}>
      {children}
      {/* bdi: the labels are code, so they keep their order in right-to-left pages. */}
      <Text size="xs" tone="secondary"><bdi>{label}</bdi></Text>
    </Stack>
  );
}

/** What shows when a picture cannot load, and how a picture fills its frame. */
export const Fallbacks: Story = {
  name: 'Fallbacks and fit',
  render: () => (
    <DemoFrame
      title="When a picture fails"
      description={'A failed picture is replaced by a picture icon, or by your own fallback; screen readers still hear the alt text. fallbackSrc is tried first. fit="contain" shows the whole picture, letterboxed, instead of cropping it.'}
      code={`<Image src="/missing.jpg" alt="Product photo" ratio={1} />
<Image src="/missing.jpg" fallbackSrc="/placeholder.svg" alt="Harbour" ratio={1} />
<Image src="/missing.jpg" alt="Product photo" ratio={1} fallback="No preview yet" />
<Image src="/dunes.jpg" alt="Desert dunes" ratio={1} fit="contain" />`}
    >
      <Grid minChildWidth="140px" gap={4}>
        <Labelled label="Default fallback">
          <Image src="images/missing.jpg" alt="Product photo" ratio={1} />
        </Labelled>
        <Labelled label="fallbackSrc">
          <Image src="images/missing.jpg" fallbackSrc="images/harbour.svg" alt="Sailing boat in a harbour at sunset" ratio={1} />
        </Labelled>
        <Labelled label="Custom fallback">
          <Image src="images/missing.jpg" alt="Product photo" ratio={1} fallback="No preview yet" />
        </Labelled>
        <Labelled label={'fit="contain"'}>
          <Image src="images/dunes.svg" alt="Desert dunes under an evening sky" ratio={1} fit="contain" style={{ background: 'var(--ui-color-surface-muted)' }} />
        </Labelled>
        <Labelled label={'radius="full"'}>
          <Image src="images/forest.svg" alt="Path through pine forest below green hills" ratio={1} radius="full" />
        </Labelled>
      </Grid>
    </DemoFrame>
  ),
};
