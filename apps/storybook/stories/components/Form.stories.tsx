import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button, Checkbox, Form, Grid, PasswordField, RadioGroup, Radio, Select, Stack, Switch, Text, TextField, toast, useForm,
} from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Inputs & Actions/Form', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface Workspace {
  name: string;
  email: string;
  password: string;
  confirm: string;
  plan: string;
  billing: string;
  terms: boolean;
  updates: boolean;
}

const taken = ['acme', 'design', 'studio'];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const SignUp: Story = {
  name: 'Form',
  render: function Render() {
    const form = useForm<Workspace>({
      initialValues: { name: '', email: '', password: '', confirm: '', plan: '', billing: 'monthly', terms: false, updates: true },
      validate: {
        name: async (v) => {
          if (!v.trim()) return 'Enter a workspace name';
          await wait(250); // pretend to ask the server
          return taken.includes(v.trim().toLowerCase()) ? `“${v}” is taken. Try another name` : undefined;
        },
        email: (v) => (!v ? 'Enter your email address' : /^\S+@\S+\.\S+$/.test(v) ? undefined : 'Enter an email address like name@example.com'),
        password: (v) => (v.length < 8 ? 'Use at least 8 characters' : undefined),
        confirm: (v, values) => (v !== values.password ? 'Passwords do not match' : undefined),
        plan: (v) => (v ? undefined : 'Choose a plan'),
        terms: (v) => (v ? undefined : 'Accept the terms to continue'),
      },
    });

    return (
      <DemoFrame
        title="Sign-up form with validation"
        description="Errors appear when you leave a field and clear as soon as it's fixed. Submitting moves focus to the first problem. Try the names acme or studio for an async error."
        code={`const form = useForm({
  initialValues: { email: '', plan: '', terms: false },
  validate: {
    email: (v) => (!v ? 'Enter your email address' : undefined),
    plan: (v) => (v ? undefined : 'Choose a plan'),
    terms: (v) => (v ? undefined : 'Accept the terms to continue'),
  },
});

<Form form={form} onSubmit={(values) => save(values)}>
  <TextField label="Email" {...form.getInputProps('email')} />
  <Select label="Plan" {...form.getInputProps('plan', { type: 'value' })}>…</Select>
  <Checkbox label="I accept the terms" {...form.getInputProps('terms', { type: 'checkbox' })} />
  <Button type="submit" loading={form.isSubmitting}>Create workspace</Button>
</Form>`}
      >
        <Form
          form={form}
          aria-label="Create workspace"
          style={{ maxWidth: 560 }}
          onSubmit={async (values) => {
            await wait(800);
            if (values.email.endsWith('@example.org')) {
              form.setError('email', 'That address already has an account');
              return;
            }
            toast.success(`Workspace “${values.name}” created`);
            form.reset();
          }}
        >
          <Stack gap={4}>
            <TextField label="Workspace name" required {...form.getInputProps('name')} />
            <TextField label="Work email" type="email" required hint="Try name@example.org for a server error." {...form.getInputProps('email')} />
            <Grid minChildWidth="220px" gap={4}>
              <PasswordField label="Password" required {...form.getInputProps('password')} />
              <PasswordField label="Confirm password" required {...form.getInputProps('confirm')} />
            </Grid>
            <Select label="Plan" placeholder="Choose a plan" required {...form.getInputProps('plan', { type: 'value' })}>
              <Select.Item value="free">Free</Select.Item>
              <Select.Item value="pro">Pro</Select.Item>
              <Select.Item value="team">Team</Select.Item>
            </Select>
            <RadioGroup label="Billing" orientation="horizontal" {...form.getInputProps('billing', { type: 'value' })}>
              <Radio value="monthly" label="Monthly" />
              <Radio value="yearly" label="Yearly" />
            </RadioGroup>
            <Switch label="Product updates by email" {...form.getInputProps('updates', { type: 'checkbox' })} />
            <Checkbox label="I accept the terms of service" {...form.getInputProps('terms', { type: 'checkbox' })} />
            <Stack direction="row" gap={3} align="center">
              <Button type="submit" loading={form.isSubmitting}>Create workspace</Button>
              <Button type="button" variant="ghost" tone="neutral" onClick={() => form.reset()} disabled={!form.isDirty}>Reset</Button>
              <Text size="xs" tone="secondary">{form.submitCount ? `Submitted ${form.submitCount}×` : null}</Text>
            </Stack>
          </Stack>
        </Form>
      </DemoFrame>
    );
  },
};
