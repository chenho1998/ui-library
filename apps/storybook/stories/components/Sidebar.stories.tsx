import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Avatar, Badge, Button, ChartIcon, Drawer, FolderIcon, Heading, HomeIcon, InboxIcon, MenuIcon, SettingsIcon, Sidebar, Stack, Text, UsersIcon,
  useSidebar,
} from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = {
  title: 'Navigation & Layout/Sidebar',
  component: Sidebar,
  excludeStories: ['AppNav'],
  parameters: {
    controls: { disable: true },
    docs: { description: { component: 'App navigation down the left edge. Collapse it to icons with `Sidebar.Toggle`; on phones, put the same Sidebar in a `Drawer`.' } },
  },
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

function Brand() {
  const { collapsed } = useSidebar();
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
      <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 8, background: 'var(--ui-color-accent)', color: 'var(--ui-color-text-on-accent)' }}>A</span>
      {collapsed ? null : 'Acme'}
    </span>
  );
}

function Account() {
  const { collapsed } = useSidebar();
  return (
    <>
      <Avatar name="Aisha Rahman" size="sm" />
      {collapsed ? null : (
        <span style={{ display: 'grid', lineHeight: 1.3 }}>
          <Text size="sm" weight="medium">Aisha Rahman</Text>
          <Text size="xs" tone="secondary">aisha@acme.test</Text>
        </span>
      )}
    </>
  );
}

export function AppNav(props: React.ComponentProps<typeof Sidebar>) {
  const [page, setPage] = React.useState('home');
  const item = (id: string, label: string, icon?: React.ReactNode, badge?: number) => (
    <Sidebar.Item icon={icon} badge={badge} current={page === id} onClick={() => setPage(id)}>
      {label}
    </Sidebar.Item>
  );
  return (
    <Sidebar {...props}>
      <Sidebar.Header>
        <Brand />
        <Sidebar.Toggle />
      </Sidebar.Header>
      <Sidebar.Content>
        <Sidebar.Group label="Workspace">
          {item('home', 'Home', <HomeIcon size={18} />)}
          {item('inbox', 'Inbox', <InboxIcon size={18} />, 3)}
          {item('reports', 'Reports', <ChartIcon size={18} />)}
          <Sidebar.Submenu icon={<FolderIcon size={18} />} label="Projects" defaultOpen>
            {item('website', 'Website redesign')}
            {item('mobile', 'Mobile app')}
            {item('brand', 'Brand refresh')}
          </Sidebar.Submenu>
        </Sidebar.Group>
        <Sidebar.Group label="Account">
          {item('team', 'Team', <UsersIcon size={18} />)}
          {item('settings', 'Settings', <SettingsIcon size={18} />)}
        </Sidebar.Group>
      </Sidebar.Content>
      <Sidebar.Footer>
        <Account />
      </Sidebar.Footer>
    </Sidebar>
  );
}

export const AppShell: Story = {
  render: () => (
    <DemoFrame
      title="Collapsible workspace sidebar"
      description="Grouped navigation with active indicator bar, unread counter badges, nested submenus and icon-rail toggle."
      flush
      code={`<Sidebar>
  <Sidebar.Header><Brand /><Sidebar.Toggle /></Sidebar.Header>
  <Sidebar.Content>
    <Sidebar.Group label="Workspace">
      <Sidebar.Item icon={<HomeIcon />} current>Home</Sidebar.Item>
    </Sidebar.Group>
  </Sidebar.Content>
</Sidebar>`}
    >
      <div style={{ display: 'flex', height: 420 }}>
        <AppNav />
        <main style={{ flex: 1, padding: 28, background: 'var(--ui-color-bg)' }}>
          <Stack gap={2}>
            <Stack direction="row" gap={2} align="center">
              <Heading level={2} size="xl">Workspace home</Heading>
              <Badge tone="success" size="sm">Live</Badge>
            </Stack>
            <Text size="sm" tone="secondary">
              Select any item in the navigation rail, expand nested project submenus, or click the header toggle button to collapse down to icons.
            </Text>
          </Stack>
        </main>
      </div>
    </DemoFrame>
  ),
};

export const Collapsed: Story = {
  render: () => (
    <DemoFrame
      title="Compact icon-only rail (defaultCollapsed)"
      description="Labels stay accessible to screen readers while counter badges condense into status dots."
      flush
      code={`<Sidebar defaultCollapsed>…</Sidebar>`}
    >
      <div style={{ display: 'flex', height: 360 }}>
        <AppNav defaultCollapsed />
        <main style={{ flex: 1, padding: 28, background: 'var(--ui-color-bg)' }}>
          <Stack gap={2}>
            <Heading level={2} size="lg">Collapsed icon rail</Heading>
            <Text size="sm" tone="secondary">
              Click the panel toggle inside the 64px rail header to expand full labels and nested project submenus.
            </Text>
          </Stack>
        </main>
      </div>
    </DemoFrame>
  ),
};

export const MobileDrawer: Story = {
  name: 'On phones (in a Drawer)',
  render: () => (
    <DemoFrame
      title="Responsive mobile navigation drawer"
      description="Pair the exact same Sidebar inside a left-aligned Drawer for narrow viewports."
      code={`<Drawer>
  <Drawer.Trigger asChild><Button variant="outline">Menu</Button></Drawer.Trigger>
  <Drawer.Content side="left" size="sm" showClose={false}><AppNav /></Drawer.Content>
</Drawer>`}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          borderRadius: 'var(--ui-radius-md)',
          border: '1px solid var(--ui-color-border)',
          background: 'var(--ui-color-surface-subtle)',
        }}
      >
        <Drawer>
          <Drawer.Trigger asChild>
            <Button variant="outline" tone="neutral" size="sm" startIcon={<MenuIcon size="sm" />}>Menu</Button>
          </Drawer.Trigger>
          <Drawer.Content side="left" size="sm" showClose={false} aria-describedby={undefined}>
            <Drawer.Title className="ui-visually-hidden">Navigation</Drawer.Title>
            <div style={{ height: '100%', margin: -24 }}>
              <AppNav style={{ width: '100%', borderInlineEnd: 0 }} />
            </div>
          </Drawer.Content>
        </Drawer>
        <Text size="sm" weight="semibold">Acme Mobile</Text>
        <Avatar name="Aisha Rahman" size="xs" />
      </div>
    </DemoFrame>
  ),
};
