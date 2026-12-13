import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Accordion, Alert, Avatar, Badge, Banner, Button, Card, Checkbox, CheckboxCard, CodeBlock, Collapsible, Combobox, DatePicker, Editable, Fieldset,
  FileUpload, Grid, Heading, Image, Kbd, Menubar, NavigationMenu, NumberField, Pagination, PasswordField, PinInput, Progress, Radio, RadioCardGroup, RadioGroup,
  SegmentedControl, Select, Sidebar, Slider, SortableList, Stack, Stepper, Switch, Table, Tabs, Tag, TagInput, Text, Textarea, TextField,
  TimePicker, Toggle, ToggleGroup, HomeIcon, InboxIcon,
} from '@chenho1998/ui';
import { BarChart, SegmentedBar } from '@chenho1998/ui/charts';

/**
 * Every control and surface on one page, used by `visual/theme-coverage.spec.ts` to check that each built-in theme
 * restyles all of them. Switch the Theme toolbar to compare. Add new components here when they are added to the library.
 */
const meta = {
  title: 'Getting Started/Theme coverage',
  tags: ['!autodocs', 'dev'],
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const cities = [
  { value: 'kl', label: 'Kuala Lumpur' },
  { value: 'sg', label: 'Singapore' },
];
const rows = [
  { id: '1', name: 'Aisha Rahman', plan: 'Pro' },
  { id: '2', name: 'Wei Chen', plan: 'Team' },
];
const steps = [
  { title: 'Account', description: 'Email' },
  { title: 'Workspace', description: 'Name' },
  { title: 'Launch', description: 'Publish' },
];

const SCENE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'%3E%3Crect width='160' height='90' fill='%23cfe3ea'/%3E%3Ccircle cx='122' cy='26' r='12' fill='%23f6b27a'/%3E%3Cpath d='M0 90 50 38l26 26 22-18 62 44z' fill='%233f7c98'/%3E%3C/svg%3E";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
      <Heading level={2} size="md">{title}</Heading>
      {children}
    </section>
  );
}

export const Coverage: Story = {
  render: () => (
    <Stack gap={8} style={{ maxWidth: 1200 }}>
      <Grid minChildWidth="340px" gap={8}>
        <Section title="Text inputs">
          <TextField label="Text field" defaultValue="Website redesign" />
          <Textarea label="Textarea" defaultValue="Notes" rows={2} />
          <Editable label="Editable" defaultValue="Editable text" />
          <Editable label="Editable, open" defaultValue="Editable field" defaultEditing />
          <Select label="Select" defaultValue="pro">
            <Select.Item value="free">Free</Select.Item>
            <Select.Item value="pro">Pro</Select.Item>
          </Select>
          <NumberField label="Number field" defaultValue={5} min={1} max={10} />
          <PasswordField label="Password field" defaultValue="Secret#2026" />
          <Combobox label="Combobox" options={cities} defaultValue="kl" />
          <DatePicker label="Date picker" />
          <TimePicker label="Time picker" defaultValue="09:30" />
          <TagInput label="Tag input" defaultValue={['OKLCH', 'RTL']} />
          <PinInput label="Pin input" length={4} defaultValue="12" />
        </Section>

        <Section title="Choices and actions">
          <SegmentedControl
            aria-label="Segmented control"
            defaultValue="board"
            items={[
              { value: 'list', label: 'List' },
              { value: 'board', label: 'Board' },
              { value: 'calendar', label: 'Calendar' },
            ]}
          />
          <ToggleGroup aria-label="Toggle group" defaultValue={['bold']}>
            <ToggleGroup.Item value="bold" aria-label="Bold"><strong>B</strong></ToggleGroup.Item>
            <ToggleGroup.Item value="italic" aria-label="Italic"><em>I</em></ToggleGroup.Item>
          </ToggleGroup>
          <Checkbox label="Checkbox" defaultChecked />
          <Checkbox label="Unchecked checkbox" />
          <RadioGroup label="Radio group" defaultValue="a" orientation="horizontal">
            <Radio value="a" label="Monthly" />
            <Radio value="b" label="Yearly" />
          </RadioGroup>
          <RadioCardGroup label="Radio cards" defaultValue="team" columns={2}>
            <RadioCardGroup.Item value="free" label="Free" meta="$0" description="Radio card" />
            <RadioCardGroup.Item value="team" label="Team" meta="$12" description="Checked radio card" />
          </RadioCardGroup>
          <CheckboxCard label="Checkbox card" description="A card that is one checkbox." />
          <Switch label="Switch" defaultChecked />
          <Slider label="Slider" defaultValue={[40]} />
          <Stack direction="row" gap={2} wrap>
            <Button>Solid</Button>
            <Button variant="outline" tone="neutral">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Toggle variant="outline" defaultPressed>Toggle</Toggle>
          </Stack>
          <Menubar>
            <Menubar.Menu>
              <Menubar.Trigger>File</Menubar.Trigger>
              <Menubar.Content>
                <Menubar.Item>New file</Menubar.Item>
              </Menubar.Content>
            </Menubar.Menu>
            <Menubar.Menu>
              <Menubar.Trigger>Edit</Menubar.Trigger>
              <Menubar.Content>
                <Menubar.Item>Undo</Menubar.Item>
              </Menubar.Content>
            </Menubar.Menu>
          </Menubar>
          <Text size="sm">Search with <Kbd>⌘</Kbd><Kbd>K</Kbd></Text>
          <Stack direction="row" gap={2} align="center" wrap>
            <Badge tone="accent">Badge</Badge>
            <Tag>Tag</Tag>
            <Avatar name="Aisha Rahman" />
          </Stack>
        </Section>

        <Section title="Surfaces">
          <Card>
            <Card.Header>
              <Card.Title>Card</Card.Title>
              <Card.Description>A raised surface.</Card.Description>
            </Card.Header>
          </Card>
          <Alert tone="success" title="Alert">All changes are live.</Alert>
          <Banner tone="info" title="Banner">Read-only mode on Sunday.</Banner>
          <Collapsible title="Collapsible" defaultOpen>
            <Text size="sm">Hidden details.</Text>
          </Collapsible>
          <Fieldset legend="Fieldset card" variant="card">
            <Text size="sm">Grouped fields.</Text>
          </Fieldset>
          <FileUpload label="File upload" />
          <Grid columns={2} gap={3}>
            {/* Inline picture and no src: neither touches the network, so the page stays deterministic. */}
            <Image src={SCENE} alt="Harbour at dusk" ratio={16 / 9} />
            <Image alt="Product photo" ratio={16 / 9} />
          </Grid>
        </Section>
      </Grid>

      <Grid minChildWidth="340px" gap={8}>
        <Section title="Data">
          <Table
            caption="Table"
            columns={[{ key: 'name', header: 'Name' }, { key: 'plan', header: 'Plan' }]}
            data={rows}
            rowKey={(r) => r.id}
            pinFirstColumn
            resizableColumns
            renderExpanded={(r) => `${r.name} details`}
            defaultExpanded={new Set([rows[0]!.id])}
          />
          <SortableList
            aria-label="Sortable list"
            items={rows}
            getKey={(r) => r.id}
            getLabel={(r) => r.name}
            renderItem={(r) => `${r.name} · ${r.plan}`}
            onReorder={() => {}}
          />
          <CodeBlock language="tsx" title="CodeBlock" code={'<ThemeProvider theme={brutalistTheme} />'} />
          <Accordion type="single" collapsible defaultValue="a">
            <Accordion.Item value="a" title="Accordion">Answer.</Accordion.Item>
            <Accordion.Item value="b" title="Second item">Answer.</Accordion.Item>
          </Accordion>
          <Progress label="Progress" value={64} showValue />
        </Section>

        <Section title="Navigation">
          <Tabs defaultValue="a">
            <Tabs.List aria-label="Line tabs">
              <Tabs.Trigger value="a">Line</Tabs.Trigger>
              <Tabs.Trigger value="b">Tabs</Tabs.Trigger>
            </Tabs.List>
          </Tabs>
          <Tabs defaultValue="a" variant="pill">
            <Tabs.List aria-label="Pill tabs">
              <Tabs.Trigger value="a">Pill</Tabs.Trigger>
              <Tabs.Trigger value="b">Tabs</Tabs.Trigger>
            </Tabs.List>
          </Tabs>
          <Pagination defaultPage={2} pageCount={5} />
          <Stepper steps={steps} current={1} aria-label="Stepper" />
        </Section>

        <Section title="Charts">
          <BarChart
            label="Tickets by channel"
            data={[{ week: 'W1', email: 12, chat: 8 }, { week: 'W2', email: 15, chat: 11 }, { week: 'W3', email: 11, chat: 14 }]}
            index="week"
            series={[{ key: 'email', label: 'Email' }, { key: 'chat', label: 'Chat' }]}
            height={180}
          />
          <SegmentedBar label="Storage" data={[{ label: 'Images', value: 46 }, { label: 'Video', value: 30 }, { label: 'Other', value: 24 }]} />
        </Section>

        <Section title="NavigationMenu (open)">
          <div style={{ height: 220 }}>
            <NavigationMenu aria-label="Site" defaultValue="product">
              <NavigationMenu.List>
                <NavigationMenu.Item value="product">
                  <NavigationMenu.Trigger>Product</NavigationMenu.Trigger>
                  <NavigationMenu.Content>
                    <NavigationMenu.Panel>
                      <NavigationMenu.Link href="#" icon={<HomeIcon />} description="Dashboards and reports">Analytics</NavigationMenu.Link>
                      <NavigationMenu.Link href="#" icon={<InboxIcon />} description="Alerts by email">Alerts</NavigationMenu.Link>
                    </NavigationMenu.Panel>
                  </NavigationMenu.Content>
                </NavigationMenu.Item>
                <NavigationMenu.Item>
                  <NavigationMenu.Link href="#" active>Pricing</NavigationMenu.Link>
                </NavigationMenu.Item>
              </NavigationMenu.List>
            </NavigationMenu>
          </div>
        </Section>

        <Section title="Sidebar">
          <div style={{ height: 220, display: 'flex' }}>
            <Sidebar aria-label="Sidebar">
              <Sidebar.Content>
                <Sidebar.Group label="Workspace">
                  <Sidebar.Item icon={<HomeIcon />} current>Home</Sidebar.Item>
                  <Sidebar.Item icon={<InboxIcon />} badge={3}>Inbox</Sidebar.Item>
                </Sidebar.Group>
              </Sidebar.Content>
              <Sidebar.Footer>
                <Text size="xs" tone="secondary">Footer</Text>
              </Sidebar.Footer>
            </Sidebar>
          </div>
        </Section>
      </Grid>
    </Stack>
  ),
};
