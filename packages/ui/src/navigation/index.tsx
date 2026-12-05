import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { Slot } from '@radix-ui/react-slot';
import { cx, useControllableState } from '../utils';
import { useLocaleOverrides } from '../theme/ThemeProvider';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons';

/* ---------- Tabs ---------- */
export interface TabsProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  /** `line` underlines the active tab; `pill` fills it. Default `'line'`. */
  variant?: 'line' | 'pill';
}

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  /** Stretch triggers equally across the available width. */
  fullWidth?: boolean;
}

const TabsRoot = /* @__PURE__ */ React.forwardRef<HTMLDivElement, TabsProps>(function Tabs({ variant = 'line', className, ...rest }, ref) {
  return <TabsPrimitive.Root ref={ref} className={cx('ui-tabs', className)} data-variant={variant} {...rest} />;
});
const TabsList = /* @__PURE__ */ React.forwardRef<HTMLDivElement, TabsListProps>(
  function TabsList({ fullWidth, className, ...rest }, ref) {
    return <TabsPrimitive.List ref={ref} className={cx('ui-tabs__list', className)} data-full-width={fullWidth || undefined} {...rest} />;
  },
);

export interface TabsTriggerProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  /** Leading icon rendered before the tab label. */
  icon?: React.ReactNode;
  /** Trailing counter or badge pill rendered after the tab label. */
  badge?: React.ReactNode;
}

const TabsTrigger = /* @__PURE__ */ React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  function TabsTrigger({ icon, badge, className, children, ...rest }, ref) {
    return (
      <TabsPrimitive.Trigger ref={ref} className={cx('ui-tabs__trigger', className)} {...rest}>
        {icon}
        {children}
        {badge !== undefined && badge !== null ? <span className="ui-tabs__badge">{badge}</span> : null}
      </TabsPrimitive.Trigger>
    );
  },
);
const TabsContent = /* @__PURE__ */ React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(
  function TabsContent({ className, ...rest }, ref) {
    return <TabsPrimitive.Content ref={ref} className={cx('ui-tabs__content', className)} {...rest} />;
  },
);

/**
 * Switches between related panels on one page. Arrow keys move between tabs.
 *
 * ```tsx
 * <Tabs defaultValue="a"><Tabs.List aria-label="Settings"><Tabs.Trigger value="a">General</Tabs.Trigger>…</Tabs.List>
 * <Tabs.Content value="a">…</Tabs.Content></Tabs>
 * ```
 */
export const Tabs = /* @__PURE__ */ Object.assign(TabsRoot, { List: TabsList, Trigger: TabsTrigger, Content: TabsContent });

/* ---------- Breadcrumbs ---------- */
export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
}

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  /** Render each link with your router, e.g. `(item, children) => <NextLink href={item.href}>{children}</NextLink>`. */
  renderLink?: (item: BreadcrumbItem, children: React.ReactNode) => React.ReactElement;
}

/** Shows where the current page sits in the site hierarchy. The last item is the current page. */
export const Breadcrumbs = /* @__PURE__ */ React.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, renderLink, className, ...rest },
  ref,
) {
  const locale = useLocaleOverrides();
  return (
    <nav ref={ref} aria-label={locale.breadcrumb ?? 'Breadcrumb'} className={cx('ui-breadcrumbs', className)} {...rest}>
      <ol>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i}>
              {last || !item.href ? (
                <span aria-current={last ? 'page' : undefined} className="ui-breadcrumbs__current">
                  {item.label}
                </span>
              ) : renderLink ? (
                <Slot className="ui-breadcrumbs__link">{renderLink(item, item.label)}</Slot>
              ) : (
                <a href={item.href} className="ui-breadcrumbs__link">
                  {item.label}
                </a>
              )}
              {last ? null : (
                <span className="ui-breadcrumbs__separator" aria-hidden="true">
                  <ChevronRightIcon size={14} />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

/* ---------- Pagination ---------- */
export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Current page, 1-based. Omit with `defaultPage` for uncontrolled usage. */
  page?: number;
  /** Initial page when uncontrolled. Default 1. */
  defaultPage?: number;
  /** Number of pages. Optional when `totalItems` and `pageSize` are both provided. */
  pageCount?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown each side of the current one. Default 1. */
  siblingCount?: number;
  /** Total record count used to compute `pageCount` and the `"1–20 of 248"` summary. */
  totalItems?: number;
  /** Items per page (controlled or paired with `pageSizeOptions`). Default `20` when `totalItems` is set. */
  pageSize?: number;
  /** Available page-size choices rendered in a rows-per-page `<select>`. */
  pageSizeOptions?: number[];
  /** Called when the user selects a new `pageSize`. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Display the item range or `"Page X of Y"` summary. Default `true` when `totalItems` is provided. */
  showSummary?: boolean;
  /** Mobile-friendly compact mode showing only Previous, `"Page X of Y"` and Next. */
  compact?: boolean;
}

/** Build the list of page numbers with `'…'` gaps. Exported for custom pagers. */
export function getPageRange(page: number, pageCount: number, siblingCount = 1): Array<number | 'gap'> {
  if (pageCount <= 0) return [];
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  if (pageCount <= siblingCount * 2 + 5) return range(1, pageCount);
  const left = Math.max(page - siblingCount, 1);
  const right = Math.min(page + siblingCount, pageCount);
  const leftGap = left > 3;
  const rightGap = right < pageCount - 2;
  const edge = 3 + siblingCount * 2;
  if (!leftGap && rightGap) return [...range(1, edge), 'gap', pageCount];
  if (leftGap && !rightGap) return [1, 'gap', ...range(pageCount - edge + 1, pageCount)];
  return [1, 'gap', ...range(left, right), 'gap', pageCount];
}

/** Moves between pages of a long list or table. */
export const Pagination = /* @__PURE__ */ React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page: controlledPage,
    defaultPage = 1,
    pageCount,
    onPageChange,
    siblingCount = 1,
    totalItems,
    pageSize,
    pageSizeOptions,
    onPageSizeChange,
    showSummary,
    compact = false,
    className,
    ...rest
  },
  ref,
) {
  const locale = useLocaleOverrides();
  const [rawPage, setPage] = useControllableState(controlledPage, defaultPage, onPageChange);
  const effectivePageSize = pageSize ?? pageSizeOptions?.[0] ?? 20;
  const computedCount = pageCount ?? (totalItems !== undefined ? Math.max(1, Math.ceil(totalItems / effectivePageSize)) : 1);
  const total = Math.max(1, computedCount);
  const page = Math.min(total, Math.max(1, rawPage));
  const range = getPageRange(page, total, siblingCount);
  const pageLabel = locale.page ?? ((n: number) => `Page ${n}`);
  const pageOfLabel = locale.pageOf ?? ((p: number, c: number) => `Page ${p} of ${c}`);
  const itemRangeLabel = locale.itemRange ?? ((s: number, e: number, t: number) => `${s}–${e} of ${t}`);

  const hasSummary = showSummary ?? totalItems !== undefined;
  const hasSizer = Boolean(pageSizeOptions && pageSizeOptions.length > 0);
  const isExtended = hasSummary || hasSizer || compact;

  const summaryText =
    totalItems !== undefined
      ? totalItems === 0
        ? itemRangeLabel(0, 0, 0)
        : itemRangeLabel((page - 1) * effectivePageSize + 1, Math.min(totalItems, page * effectivePageSize), totalItems)
      : pageOfLabel(page, total);

  return (
    <nav
      ref={ref}
      aria-label={locale.pagination ?? 'Pagination'}
      className={cx('ui-pagination', className)}
      data-extended={isExtended || undefined}
      {...rest}
    >
      {hasSummary && !compact ? <span className="ui-pagination__summary">{summaryText}</span> : null}
      <ul>
        <li>
          <button type="button" className="ui-pagination__item" aria-label={locale.previousPage ?? 'Previous page'} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeftIcon size="sm" />
          </button>
        </li>
        {compact ? (
          <li className="ui-pagination__compact-label" aria-live="polite">
            {pageOfLabel(page, total)}
          </li>
        ) : (
          range.map((p, i) =>
            p === 'gap' ? (
              <li key={`gap-${i}`} className="ui-pagination__gap" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  className="ui-pagination__item"
                  aria-label={pageLabel(p)}
                  aria-current={p === page ? 'page' : undefined}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              </li>
            ),
          )
        )}
        <li>
          <button type="button" className="ui-pagination__item" aria-label={locale.nextPage ?? 'Next page'} disabled={page >= total} onClick={() => setPage(page + 1)}>
            <ChevronRightIcon size="sm" />
          </button>
        </li>
      </ul>
      {hasSizer ? (
        <label className="ui-pagination__sizer">
          <span className="ui-pagination__sizer-label">{locale.rowsPerPage ?? 'Rows per page'}</span>
          <span className="ui-pagination__select-wrap">
            <select
              className="ui-pagination__select"
              value={effectivePageSize}
              onChange={(e) => {
                const nextSize = Number(e.target.value);
                onPageSizeChange?.(nextSize);
                setPage(1);
              }}
            >
              {pageSizeOptions!.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={14} className="ui-pagination__select-icon" />
          </span>
        </label>
      ) : null}
    </nav>
  );
});
