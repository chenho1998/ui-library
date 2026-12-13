import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BellIcon, Breadcrumbs, Card, Pagination, SettingsIcon, Stack, Tabs, Text, UsersIcon } from '@chenho1998/ui';
import { DemoFrame } from './PreviewKit';

const meta = {
  title: 'Navigation & Layout/Tabs & Pagination',
  parameters: { controls: { disable: true } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const TabsExample: Story = {
  name: 'Tabs',
  render: () => (
    <DemoFrame
      title="Line, pill, icon & counter tabs"
      description="Switch views with arrow keys, Home and End. Supports icons, live counter badges, fullWidth and disabled tabs."
      badge="v0.4"
      code={`<Tabs defaultValue="general" variant="line">
  <Tabs.List aria-label="Settings">
    <Tabs.Trigger value="general" icon={<SettingsIcon size="sm" />}>General</Tabs.Trigger>
    <Tabs.Trigger value="members" icon={<UsersIcon size="sm" />} badge={12}>Members</Tabs.Trigger>
    <Tabs.Trigger value="alerts" icon={<BellIcon size="sm" />} badge="New">Notifications</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="general">...</Tabs.Content>
</Tabs>`}
    >
      <Stack gap={6}>
        {(['line', 'pill'] as const).map((variant) => (
          <Tabs key={variant} defaultValue="general" variant={variant}>
            <Tabs.List aria-label={`Settings (${variant})`}>
              <Tabs.Trigger value="general" icon={<SettingsIcon size="sm" />}>General</Tabs.Trigger>
              <Tabs.Trigger value="members" icon={<UsersIcon size="sm" />} badge={12}>Members</Tabs.Trigger>
              <Tabs.Trigger value="billing" icon={<BellIcon size="sm" />} badge="Pro">Billing</Tabs.Trigger>
              <Tabs.Trigger value="audit" disabled>Audit log</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="general"><Text tone="secondary">Workspace name, logo and language preferences.</Text></Tabs.Content>
            <Tabs.Content value="members"><Text tone="secondary">12 active members with role-based permissions.</Text></Tabs.Content>
            <Tabs.Content value="billing"><Text tone="secondary">Plan tier, invoices and payment method.</Text></Tabs.Content>
          </Tabs>
        ))}
      </Stack>
    </DemoFrame>
  ),
};

export const VerticalAndFullWidthTabs: Story = {
  name: 'Vertical & full-width tabs',
  render: () => (
    <DemoFrame
      title="Vertical sidebar tabs & full-width segmented tabs"
      description="Pass orientation='vertical' for settings side-rails, or fullWidth on Tabs.List for equal-width mobile bars."
      badge="v0.4"
      code={`<Tabs defaultValue="profile" orientation="vertical">
  <Tabs.List aria-label="Account sections">
    <Tabs.Trigger value="profile">Profile</Tabs.Trigger>
    <Tabs.Trigger value="security" badge="2FA">Security</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="profile">...</Tabs.Content>
</Tabs>`}
    >
      <Stack gap={6}>
        <Card padding="sm">
          <Tabs defaultValue="profile" orientation="vertical">
            <Tabs.List aria-label="Account sections">
              <Tabs.Trigger value="profile">Profile</Tabs.Trigger>
              <Tabs.Trigger value="security" badge="2FA">Security</Tabs.Trigger>
              <Tabs.Trigger value="tokens" badge={4}>API tokens</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="profile">
              <Text tone="secondary">Public display name, avatar, bio and regional timezone settings.</Text>
            </Tabs.Content>
            <Tabs.Content value="security">
              <Text tone="secondary">Passkeys, TOTP authenticator app and active session management.</Text>
            </Tabs.Content>
            <Tabs.Content value="tokens">
              <Text tone="secondary">Scoped personal access tokens for CI/CD deployments.</Text>
            </Tabs.Content>
          </Tabs>
        </Card>
        <Tabs defaultValue="day" variant="pill">
          <Tabs.List aria-label="Time window" fullWidth>
            <Tabs.Trigger value="day">24 hours</Tabs.Trigger>
            <Tabs.Trigger value="week">7 days</Tabs.Trigger>
            <Tabs.Trigger value="month">30 days</Tabs.Trigger>
          </Tabs.List>
        </Tabs>
      </Stack>
    </DemoFrame>
  ),
};

export const BreadcrumbsExample: Story = {
  name: 'Breadcrumbs',
  render: () => (
    <DemoFrame
      title="Breadcrumbs"
      description="Semantic navigation trail marking the current page with aria-current='page'."
      code={`<Breadcrumbs items={[{ label: 'Home', href: '#' }, { label: 'Projects', href: '#' }, { label: 'Website redesign' }]} />`}
    >
      <Breadcrumbs items={[{ label: 'Home', href: '#' }, { label: 'Projects', href: '#' }, { label: 'Website redesign' }]} />
    </DemoFrame>
  ),
};

export const PaginationExample: Story = {
  name: 'Pagination',
  render: function Render() {
    const [page, setPage] = React.useState(3);
    const [pageSize, setPageSize] = React.useState(20);
    return (
      <DemoFrame
        title="Pagination, page-size selector & compact mobile bar"
        description="Supports standard numbered buttons, live '1–20 of 248' item range summaries with pageSizeOptions, and compact mobile mode."
        badge="v0.4"
        code={`<Pagination
  page={page}
  onPageChange={setPage}
  totalItems={248}
  pageSize={pageSize}
  pageSizeOptions={[10, 20, 50]}
  onPageSizeChange={setPageSize}
/>
<Pagination defaultPage={4} pageCount={12} compact />`}
      >
        <Stack gap={5}>
          <Pagination
            page={page}
            onPageChange={setPage}
            totalItems={248}
            pageSize={pageSize}
            pageSizeOptions={[10, 20, 50]}
            onPageSizeChange={setPageSize}
          />
          <Pagination defaultPage={4} pageCount={12} compact />
        </Stack>
      </DemoFrame>
    );
  },
};
