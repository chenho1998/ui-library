import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DescriptionList, Editable, Heading, Stack, Text, toast } from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Inputs & Actions/Editable', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** A page title and description edited in place. */
export const InPlace: Story = {
  name: 'Editable',
  render: function Render() {
    const [title, setTitle] = React.useState('Q3 launch plan');
    const [summary, setSummary] = React.useState('');
    return (
      <DemoFrame
        title="Edit in place"
        description="Click the text (or Tab to it and press Enter). Enter saves, Escape cancels, and clicking away saves. It takes the font around it, so it works inside a heading."
        badge="Inline"
        maxWidth={760}
        code={`<Heading level={2}>
  <Editable label="Project name" value={title} onValueChange={setTitle}
    validate={(v) => (v.trim() ? undefined : 'A name is required.')} />
</Heading>
<Editable label="Summary" placeholder="Add a summary" multiline controls
  value={summary} onValueChange={setSummary} />`}
      >
        <Stack gap={3}>
          <Heading level={2}>
            <Editable
              label="Project name"
              value={title}
              onValueChange={(v) => {
                setTitle(v);
                toast.success('Name saved');
              }}
              validate={(v) => (v.trim() ? undefined : 'A name is required.')}
              maxLength={60}
            />
          </Heading>
          <Editable label="Summary" placeholder="Add a summary" multiline controls value={summary} onValueChange={setSummary} />
          <Text size="sm" tone="secondary">In a summary, Shift+Enter starts a new line.</Text>
        </Stack>
      </DemoFrame>
    );
  },
};

/** Values in a details list, each editable on its own. */
export const Details: Story = {
  name: 'In a details list',
  render: function Render() {
    const [owner, setOwner] = React.useState('Aisha Rahman');
    const [budget, setBudget] = React.useState('RM 48,000');
    const [channel, setChannel] = React.useState('#launch-q3');
    return (
      <DemoFrame
        title="Project details"
        description={'submitOnBlur={false} makes clicking away cancel instead of save. disabled shows the value without the edit affordance.'}
        badge="Details"
        maxWidth={760}
        code={`<DescriptionList layout="inline">
  <DescriptionList.Item term="Owner">
    <Editable label="Owner" value={owner} onValueChange={setOwner} />
  </DescriptionList.Item>
  …
</DescriptionList>`}
      >
        <DescriptionList layout="inline">
          <DescriptionList.Item term="Owner">
            <Editable label="Owner" value={owner} onValueChange={setOwner} />
          </DescriptionList.Item>
          <DescriptionList.Item term="Budget">
            <Editable label="Budget" value={budget} onValueChange={setBudget} submitOnBlur={false} />
          </DescriptionList.Item>
          <DescriptionList.Item term="Slack channel">
            <Editable label="Slack channel" value={channel} onValueChange={setChannel} />
          </DescriptionList.Item>
          <DescriptionList.Item term="Created">
            <Editable label="Created" value="12 March 2026" disabled />
          </DescriptionList.Item>
        </DescriptionList>
      </DemoFrame>
    );
  },
};
