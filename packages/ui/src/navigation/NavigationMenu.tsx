import * as React from 'react';
import * as NavigationMenuPrimitive from '@radix-ui/react-navigation-menu';
import { Slottable } from '@radix-ui/react-slot';
import { cx } from '../utils';
import { useDirection } from '../theme/ThemeProvider';
import { ChevronDownIcon } from '../icons';

export type NavigationMenuProps = React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>;

const NavigationMenuRoot = /* @__PURE__ */ React.forwardRef<HTMLElement, NavigationMenuProps>(function NavigationMenu(
  { className, dir, ...rest },
  ref,
) {
  const themeDir = useDirection();
  return <NavigationMenuPrimitive.Root ref={ref} dir={dir ?? themeDir} className={cx('ui-navigation-menu', className)} {...rest} />;
});

const NavigationMenuList = /* @__PURE__ */ React.forwardRef<
  HTMLUListElement,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>
>(function NavigationMenuList({ className, ...rest }, ref) {
  return <NavigationMenuPrimitive.List ref={ref} className={cx('ui-navigation-menu__list', className)} {...rest} />;
});

const NavigationMenuItem = /* @__PURE__ */ React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Item>
>(function NavigationMenuItem({ className, ...rest }, ref) {
  return <NavigationMenuPrimitive.Item ref={ref} className={cx('ui-navigation-menu__item', className)} {...rest} />;
});

const NavigationMenuTrigger = /* @__PURE__ */ React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Trigger>
>(function NavigationMenuTrigger({ className, children, ...rest }, ref) {
  return (
    <NavigationMenuPrimitive.Trigger ref={ref} className={cx('ui-navigation-menu__trigger', className)} {...rest}>
      {children}
      <ChevronDownIcon size="sm" className="ui-icon ui-navigation-menu__chevron" />
    </NavigationMenuPrimitive.Trigger>
  );
});

export interface NavigationMenuContentProps extends React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Content> {
  /** Which edge of the item the panel lines up with. Use `'end'` for items near the end of the bar. Default `'start'`. */
  align?: 'start' | 'center' | 'end';
}

const NavigationMenuContent = /* @__PURE__ */ React.forwardRef<HTMLDivElement, NavigationMenuContentProps>(function NavigationMenuContent(
  { align = 'start', className, ...rest },
  ref,
) {
  return (
    <NavigationMenuPrimitive.Content
      ref={ref}
      data-align={align}
      className={cx('ui-navigation-menu__content', 'ui-menu-surface', className)}
      {...rest}
    />
  );
});

export interface NavigationMenuLinkProps extends React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Link> {
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Secondary line under the label, for links inside a panel. */
  description?: React.ReactNode;
}

const NavigationMenuLink = /* @__PURE__ */ React.forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(function NavigationMenuLink(
  { icon, description, className, children, ...rest },
  ref,
) {
  return (
    <NavigationMenuPrimitive.Link
      ref={ref}
      className={cx('ui-navigation-menu__link', className)}
      data-rich={icon ? 'icon' : description ? 'text' : undefined}
      {...rest}
    >
      {icon ? (
        <span className="ui-navigation-menu__link-icon" aria-hidden>
          {icon}
        </span>
      ) : null}
      <Slottable>{children}</Slottable>
      {description ? <span className="ui-navigation-menu__link-description">{description}</span> : null}
    </NavigationMenuPrimitive.Link>
  );
});

export interface NavigationMenuPanelProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Number of link columns. Default `1`. */
  columns?: 1 | 2 | 3;
}

/** A grid of links inside `NavigationMenu.Content`. Each child is wrapped in a list item. */
const NavigationMenuPanel = /* @__PURE__ */ React.forwardRef<HTMLUListElement, NavigationMenuPanelProps>(function NavigationMenuPanel(
  { columns = 1, className, style, children, ...rest },
  ref,
) {
  return (
    <ul
      ref={ref}
      className={cx('ui-navigation-menu__panel', className)}
      style={{ '--_columns': columns, ...style } as React.CSSProperties}
      {...rest}
    >
      {React.Children.map(children, (child) => (child == null || child === false ? null : <li>{child}</li>))}
    </ul>
  );
});

/**
 * A site's top navigation: links and buttons that open panels of links. Built on Radix Navigation Menu, so it
 * opens on hover or click, moves between items with the arrow keys, and closes with Escape.
 */
export const NavigationMenu = /* @__PURE__ */ Object.assign(NavigationMenuRoot, {
  List: NavigationMenuList,
  Item: NavigationMenuItem,
  Trigger: NavigationMenuTrigger,
  Content: NavigationMenuContent,
  Link: NavigationMenuLink,
  Panel: NavigationMenuPanel,
});
