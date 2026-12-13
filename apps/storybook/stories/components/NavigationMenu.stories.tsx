import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  BellIcon,
  ChartIcon,
  FileIcon,
  GlobeIcon,
  LockIcon,
  NavigationMenu,
  Text,
  UsersIcon,
} from '@chenho1998/ui';
import { DemoFrame } from '../PreviewKit';

const meta = { title: 'Navigation & Layout/NavigationMenu', parameters: { controls: { disable: true } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/* Links point at '#' so clicking around the demo never leaves Storybook. */
function SiteHeader({ defaultValue }: { defaultValue?: string }) {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--ui-space-6)',
        paddingBlock: 'var(--ui-space-2)',
        borderBottom: '1px solid var(--ui-color-border)',
      }}
    >
      <Text weight="semibold">Northwind</Text>
      <NavigationMenu aria-label="Main" defaultValue={defaultValue}>
        <NavigationMenu.List>
          <NavigationMenu.Item value="product">
            <NavigationMenu.Trigger>Product</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <NavigationMenu.Panel columns={2}>
                <NavigationMenu.Link href="#" icon={<ChartIcon />} description="Dashboards, funnels and retention in one place.">
                  Analytics
                </NavigationMenu.Link>
                <NavigationMenu.Link href="#" icon={<BellIcon />} description="Send alerts to Slack, email or your phone.">
                  Alerts
                </NavigationMenu.Link>
                <NavigationMenu.Link href="#" icon={<UsersIcon />} description="Roles, groups and single sign-on.">
                  Teams
                </NavigationMenu.Link>
                <NavigationMenu.Link href="#" icon={<LockIcon />} description="Audit logs, data residency and SOC 2.">
                  Security
                </NavigationMenu.Link>
              </NavigationMenu.Panel>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
          <NavigationMenu.Item value="resources">
            <NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
            <NavigationMenu.Content>
              <NavigationMenu.Panel>
                <NavigationMenu.Link href="#" description="Step-by-step setup for new workspaces.">
                  Guides
                </NavigationMenu.Link>
                <NavigationMenu.Link href="#" description="Every endpoint, with examples.">
                  API reference
                </NavigationMenu.Link>
                <NavigationMenu.Link href="#" description="What shipped this month.">
                  Changelog
                </NavigationMenu.Link>
              </NavigationMenu.Panel>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
          <NavigationMenu.Item>
            <NavigationMenu.Link href="#" active>
              Pricing
            </NavigationMenu.Link>
          </NavigationMenu.Item>
          <NavigationMenu.Item value="company">
            <NavigationMenu.Trigger>Company</NavigationMenu.Trigger>
            <NavigationMenu.Content align="end">
              <NavigationMenu.Panel>
                <NavigationMenu.Link href="#" icon={<FileIcon />}>
                  About
                </NavigationMenu.Link>
                <NavigationMenu.Link href="#" icon={<GlobeIcon />}>
                  Careers
                </NavigationMenu.Link>
              </NavigationMenu.Panel>
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        </NavigationMenu.List>
      </NavigationMenu>
    </header>
  );
}

export const Default: Story = {
  name: 'NavigationMenu',
  render: () => (
    <DemoFrame
      title="Site navigation"
      description="Hover or click a section to open its panel. Tab and the arrow keys move between sections, Enter opens one, Tab goes into its links, and Escape closes it and returns to the section. On small screens, put the same links in a Drawer or Sidebar instead."
      code={`<NavigationMenu aria-label="Main">
  <NavigationMenu.List>
    <NavigationMenu.Item value="product">
      <NavigationMenu.Trigger>Product</NavigationMenu.Trigger>
      <NavigationMenu.Content>
        <NavigationMenu.Panel columns={2}>
          <NavigationMenu.Link href="/analytics" icon={<ChartIcon />} description="Dashboards and funnels.">
            Analytics
          </NavigationMenu.Link>
          …
        </NavigationMenu.Panel>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
    <NavigationMenu.Item>
      <NavigationMenu.Link href="/pricing" active>Pricing</NavigationMenu.Link>
    </NavigationMenu.Item>
  </NavigationMenu.List>
</NavigationMenu>`}
    >
      <div style={{ minHeight: 300 }}>
        <SiteHeader />
      </div>
    </DemoFrame>
  ),
};

/** Stands in for a router's link component (react-router, Next.js, TanStack): it takes `to` and renders an anchor. */
const RouterLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }>(
  function RouterLink({ to, children, ...rest }, ref) {
    return (
      <a ref={ref} href={`#${to}`} {...rest}>
        {children}
      </a>
    );
  },
);

export const RouterLinks: Story = {
  name: 'With a router',
  render: function Render() {
    const [path, setPath] = React.useState('/docs/guides');
    const go = (to: string) => (event: React.MouseEvent) => {
      event.preventDefault();
      setPath(to);
    };
    const docs = [
      { to: '/docs/guides', label: 'Guides', description: 'Step-by-step setup for new workspaces.' },
      { to: '/docs/api', label: 'API reference', description: 'Every endpoint, with examples.' },
    ];
    return (
      <DemoFrame
        title="Router links and the current page"
        description={'Pass asChild to render your router\'s link component; the icon and description still wrap around it. Mark the page you are on with active, which sets aria-current="page".'}
        code={`import { Link } from 'react-router-dom';

<NavigationMenu.Link asChild active={pathname === '/docs/guides'} description="Step-by-step setup.">
  <Link to="/docs/guides">Guides</Link>
</NavigationMenu.Link>`}
      >
        <div style={{ minHeight: 220 }}>
          <NavigationMenu aria-label="Docs" defaultValue="docs">
            <NavigationMenu.List>
              <NavigationMenu.Item value="docs">
                <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
                <NavigationMenu.Content>
                  <NavigationMenu.Panel>
                    {docs.map((doc) => (
                      <NavigationMenu.Link key={doc.to} asChild active={path === doc.to} icon={<FileIcon />} description={doc.description}>
                        <RouterLink to={doc.to} onClick={go(doc.to)}>
                          {doc.label}
                        </RouterLink>
                      </NavigationMenu.Link>
                    ))}
                  </NavigationMenu.Panel>
                </NavigationMenu.Content>
              </NavigationMenu.Item>
              <NavigationMenu.Item>
                <NavigationMenu.Link asChild active={path === '/pricing'}>
                  <RouterLink to="/pricing" onClick={go('/pricing')}>
                    Pricing
                  </RouterLink>
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            </NavigationMenu.List>
          </NavigationMenu>
          <Text size="sm" tone="secondary" style={{ marginTop: 'var(--ui-space-3)' }}>
            Current path: <code>{path}</code>
          </Text>
        </div>
      </DemoFrame>
    );
  },
};
