import * as React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeIcon, NavigationMenu, ThemeProvider } from '../src';
import { axeViolations, renderUI } from './utils';

function SiteNav(props: React.ComponentProps<typeof NavigationMenu>) {
  return (
    <NavigationMenu aria-label="Main" {...props}>
      <NavigationMenu.List>
        <NavigationMenu.Item value="products">
          <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
          <NavigationMenu.Content>
            <NavigationMenu.Panel columns={2}>
              <NavigationMenu.Link href="/analytics" icon={<HomeIcon />} description="Dashboards and reports">
                Analytics
              </NavigationMenu.Link>
              <NavigationMenu.Link href="/billing" description="Invoices and plans">
                Billing
              </NavigationMenu.Link>
              {false}
            </NavigationMenu.Panel>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item value="docs">
          <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
          <NavigationMenu.Content align="end">
            <NavigationMenu.Panel>
              <NavigationMenu.Link href="/guides">Guides</NavigationMenu.Link>
            </NavigationMenu.Panel>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item>
          <NavigationMenu.Link href="/pricing" active>
            Pricing
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu>
  );
}

describe('NavigationMenu', () => {
  it('renders a labelled nav with buttons for panels and links for pages', async () => {
    const { container } = renderUI(<SiteNav />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveClass('ui-navigation-menu');
    expect(screen.getByRole('button', { name: 'Products' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: /Analytics/ })).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('opens a panel on click, lists its links, and closes with Escape back on the trigger', async () => {
    const { container } = renderUI(<SiteNav />);
    const trigger = screen.getByRole('button', { name: 'Products' });
    act(() => trigger.focus());
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const analytics = screen.getByRole('link', { name: /Analytics/ });
    expect(analytics).toHaveAttribute('href', '/analytics');
    expect(analytics).toHaveAttribute('data-rich', 'icon');
    expect(analytics).toHaveTextContent('Dashboards and reports');
    expect(screen.getByRole('link', { name: /Billing/ })).toHaveAttribute('data-rich', 'text');
    const panel = container.querySelector('.ui-navigation-menu__panel')!;
    expect(panel.querySelectorAll(':scope > li')).toHaveLength(2);
    expect(panel).toHaveStyle({ '--_columns': '2' });
    expect(container.querySelector('.ui-navigation-menu__content')).toHaveClass('ui-menu-surface');
    expect(await axeViolations(container)).toEqual([]);

    fireEvent.keyDown(analytics, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('moves between items with the arrow keys and follows the theme direction', async () => {
    render(
      <ThemeProvider defaultColorScheme="light" dir="rtl">
        <SiteNav />
      </ThemeProvider>,
    );
    expect(screen.getByRole('navigation')).toHaveAttribute('dir', 'rtl');
    const products = screen.getByRole('button', { name: 'Products' });
    act(() => products.focus());
    // In right-to-left text the next item is to the left.
    fireEvent.keyDown(products, { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Docs' })).toHaveFocus());
    fireEvent.keyDown(screen.getByRole('button', { name: 'Docs' }), { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByRole('link', { name: 'Pricing' })).toHaveFocus());
  });

  it('lines a panel up with the end of its item when asked', () => {
    renderUI(<SiteNav defaultValue="docs" />);
    expect(screen.getByRole('link', { name: 'Guides' }).closest('.ui-navigation-menu__content')).toHaveAttribute('data-align', 'end');
  });

  it('wraps the icon and description around a router link with asChild', () => {
    const RouterLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }>(
      function RouterLink({ to, children, ...rest }, ref) {
        return (
          <a ref={ref} href={to} data-router="" {...rest}>
            {children}
          </a>
        );
      },
    );
    renderUI(
      <NavigationMenu aria-label="Docs">
        <NavigationMenu.List>
          <NavigationMenu.Item>
            <NavigationMenu.Link asChild active icon={<HomeIcon />} description="Start here">
              <RouterLink to="/guides">Guides</RouterLink>
            </NavigationMenu.Link>
          </NavigationMenu.Item>
        </NavigationMenu.List>
      </NavigationMenu>,
    );
    const link = screen.getByRole('link', { name: /Guides/ });
    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveAttribute('href', '/guides');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('ui-navigation-menu__link');
    expect(link.querySelector('.ui-navigation-menu__link-icon')).not.toBeNull();
    expect(link).toHaveTextContent('GuidesStart here');
  });
});
