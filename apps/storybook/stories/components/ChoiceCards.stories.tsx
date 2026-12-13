import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CheckboxCard, CheckboxCardGroup, RadioCardGroup, Stack, Text } from '@chenho1998/ui';
import { BellIcon, GlobeIcon, LockIcon, MailIcon, UsersIcon } from '@chenho1998/icons';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Inputs & Actions/CheckboxCard & RadioCard', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const plans = [
  { value: 'free', label: 'Free', meta: '$0', description: 'For trying things out.', features: '1 project · 2 members' },
  { value: 'team', label: 'Team', meta: '$12/mo', description: 'For small teams shipping weekly.', features: '20 projects · 10 members' },
  { value: 'business', label: 'Business', meta: '$40/mo', description: 'SSO, audit logs and priority support.', features: 'Unlimited projects and members' },
];

/** One plan from three: arrow keys move between the cards and select as they go. */
export const Plans: Story = {
  name: 'RadioCard: plans',
  render: function Render() {
    const [plan, setPlan] = React.useState('team');
    return (
      <DemoFrame
        title="Choose a plan"
        description="The whole card is the radio's label. Arrow keys move between cards (reversed in right-to-left text); the title names each card and the price and description are read after it."
        badge="Radio"
        code={`<RadioCardGroup label="Plan" value={plan} onValueChange={setPlan} columns={3}>
  <RadioCardGroup.Item value="free" label="Free" meta="$0" description="For trying things out.">
    1 project · 2 members
  </RadioCardGroup.Item>
  <RadioCardGroup.Item value="team" label="Team" meta="$12/mo" … />
  <RadioCardGroup.Item value="business" label="Business" meta="$40/mo" … />
</RadioCardGroup>`}
      >
        <Stack gap={3}>
          <RadioCardGroup label="Plan" value={plan} onValueChange={setPlan} columns={3} hint="You can change plans at any time.">
            {plans.map((p) => (
              <RadioCardGroup.Item key={p.value} value={p.value} label={p.label} meta={p.meta} description={p.description}>
                {p.features}
              </RadioCardGroup.Item>
            ))}
          </RadioCardGroup>
          <Text size="sm" tone="secondary">Selected: {plans.find((p) => p.value === plan)?.label}</Text>
        </Stack>
      </DemoFrame>
    );
  },
};

/** Several settings at once, with icons and the checkbox at the end. */
export const Notifications: Story = {
  name: 'CheckboxCard: settings',
  render: function Render() {
    const [value, setValue] = React.useState(['mail', 'mentions']);
    return (
      <DemoFrame
        title="Notify me about"
        description="A CheckboxCardGroup keeps the list of checked values. A card can also stand alone with checked / onCheckedChange."
        badge="Checkbox"
        code={`<CheckboxCardGroup label="Notify me about" value={value} onValueChange={setValue} indicator="end">
  <CheckboxCardGroup.Item value="mail" icon={<MailIcon />} label="Email digests" description="A summary every morning." />
  …
</CheckboxCardGroup>

<CheckboxCard label="Two-factor sign-in" description="Ask for a code from your phone." />`}
      >
        <Stack gap={5}>
          <CheckboxCardGroup label="Notify me about" value={value} onValueChange={setValue} indicator="end" columns={2}>
            <CheckboxCardGroup.Item value="mail" icon={<MailIcon />} label="Email digests" description="A summary every morning." />
            <CheckboxCardGroup.Item value="mentions" icon={<BellIcon />} label="Mentions" description="When someone @mentions you." />
            <CheckboxCardGroup.Item value="invites" icon={<UsersIcon />} label="Invitations" description="When you are added to a team." />
            <CheckboxCardGroup.Item value="status" icon={<GlobeIcon />} label="Status updates" description="Outages and maintenance." disabled />
          </CheckboxCardGroup>
          <Text size="sm" tone="secondary">Value: [{value.join(', ')}]</Text>
          <CheckboxCard icon={<LockIcon />} label="Two-factor sign-in" meta="Recommended" description="Ask for a code from your phone when you sign in on a new device." />
        </Stack>
      </DemoFrame>
    );
  },
};

/** Tiles with no visible radio: the border, tint and ring show the choice. */
export const Tiles: Story = {
  name: 'RadioCard: tiles without a radio',
  render: () => (
    <DemoFrame
      title="Region"
      description={'indicator="none" hides the radio but keeps it in the page for the keyboard and screen readers; the focus ring moves to the card.'}
      badge="Tiles"
      code={`<RadioCardGroup label="Region" defaultValue="sg" indicator="none">
  <RadioCardGroup.Item value="sg" label="Singapore" description="ap-southeast-1" />
  …
</RadioCardGroup>`}
    >
      <RadioCardGroup label="Region" defaultValue="sg" indicator="none" style={{ '--ui-choice-card-min': '10rem' } as React.CSSProperties}>
        <RadioCardGroup.Item value="sg" label="Singapore" description="ap-southeast-1" />
        <RadioCardGroup.Item value="jkt" label="Jakarta" description="ap-southeast-3" />
        <RadioCardGroup.Item value="tyo" label="Tokyo" description="ap-northeast-1" />
        <RadioCardGroup.Item value="fra" label="Frankfurt" description="eu-central-1" />
      </RadioCardGroup>
    </DemoFrame>
  ),
};
