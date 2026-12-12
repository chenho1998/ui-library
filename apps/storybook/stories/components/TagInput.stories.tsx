import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Grid, Stack, TagInput, Text } from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = {
  title: 'Inputs & Actions/TagInput',
  tags: ['v04'],
  component: TagInput,
  args: {
    label: 'Project topics',
    placeholder: 'Type a topic and press Enter…',
    hint: 'Press Enter or comma to add a tag, or paste a comma-separated list.',
    defaultValue: ['Design System', 'Accessibility', 'OKLCH'],
    size: 'md',
    maxTags: 6,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    maxTags: { control: { type: 'number', min: 1, max: 12 } },
    disabled: { control: 'boolean' },
    allowDuplicates: { control: 'boolean' },
  },
} satisfies Meta<typeof TagInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <DemoFrame
      title="TagInput playground"
      description="Type and press Enter or comma, press Backspace on an empty input to pop the last tag, or paste comma-separated text."
      badge="v0.4"
      maxWidth={680}
    >
      <TagInput {...args} />
    </DemoFrame>
  ),
};

export const StatesAndLimits: Story = {
  name: 'Limits & validation',
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [emails, setEmails] = React.useState(['aisha@acme.co', 'daniel@acme.co']);
    return (
      <DemoFrame
        title="Max tag cap, controlled state & inline validation"
        description="Built on Field and Tag with 3:1 input outlines, shared focus halos and native form submission via name."
        badge="Forms"
        code={`<TagInput
  label="Invite reviewers"
  name="reviewers"
  value={emails}
  onValueChange={setEmails}
  maxTags={4}
  hint={\`\${emails.length} / 4 reviewers selected\`}
/>`}
      >
        <Grid minChildWidth="280px" gap={5} stretch>
          <Stack gap={2}>
            <TagInput
              label="Invite reviewers"
              name="reviewers"
              value={emails}
              onValueChange={setEmails}
              maxTags={4}
              placeholder="name@acme.co"
              hint={`${emails.length} / 4 reviewers added`}
            />
            <Text size="xs" tone="secondary">
              Form payload: <code>reviewers={emails.join(',')}</code>
            </Text>
          </Stack>
          <TagInput
            label="Required labels"
            defaultValue={[]}
            placeholder="Add at least one release label…"
            error="Select at least one release label before publishing."
            required
          />
        </Grid>
      </DemoFrame>
    );
  },
};
