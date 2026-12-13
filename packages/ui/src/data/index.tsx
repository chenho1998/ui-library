import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { Slot } from '@radix-ui/react-slot';
import { cx, useControllableState, type Size } from '../utils';
import { useLocaleOverrides } from '../theme/ThemeProvider';
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, ChevronRightIcon, InboxIcon, XIcon } from '../icons';
import { Checkbox } from '../forms';
import { Skeleton } from '../feedback';

/* ---------- Card ---------- */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Default `'outline'`. */
  variant?: 'outline' | 'elevated' | 'subtle';
  /** Inner padding as a size. Default `'md'` (24 px). */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Render the child (e.g. a link) as the card, with hover styles. */
  asChild?: boolean;
  /** Adds hover and focus styles for clickable cards. */
  interactive?: boolean;
}

const CardRoot = /* @__PURE__ */ React.forwardRef<HTMLDivElement, CardProps>(function Card(
  { variant = 'outline', padding = 'md', asChild, interactive, className, ...rest },
  ref,
) {
  const Comp = asChild ? Slot : 'div';
  return (
    <Comp
      ref={ref}
      className={cx('ui-card', className)}
      data-variant={variant}
      data-padding={padding}
      data-interactive={interactive || asChild || undefined}
      {...rest}
    />
  );
});

const part = (cls: string) =>
  /* @__PURE__ */ React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function CardPart({ className, ...rest }, ref) {
    return <div ref={ref} className={cx(cls, className)} {...rest} />;
  });
const CardTitle = /* @__PURE__ */ React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement> & { level?: 2 | 3 | 4 }>(
  function CardTitle({ level = 3, className, ...rest }, ref) {
    const H = `h${level}` as 'h3';
    return <H ref={ref} className={cx('ui-card__title', className)} {...rest} />;
  },
);

/** Groups related content and actions about one subject. */
export const Card = /* @__PURE__ */ Object.assign(CardRoot, {
  Header: /* @__PURE__ */ part('ui-card__header'),
  Title: CardTitle,
  Description: /* @__PURE__ */ React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(function CardDescription({ className, ...rest }, ref) {
    return <p ref={ref} className={cx('ui-card__description', className)} {...rest} />;
  }),
  Body: /* @__PURE__ */ part('ui-card__body'),
  Footer: /* @__PURE__ */ part('ui-card__footer'),
});

/* ---------- Avatar ---------- */
export type AvatarStatus = 'online' | 'busy' | 'away' | 'offline';

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string;
  /** Person or entity name: used for alt text and initials. */
  name: string;
  /** 24 / 32 / 40 / 56 px. Default `'md'`. */
  size?: 'xs' | Size;
  shape?: 'circle' | 'square';
  /**
   * Fallback colour. `'auto'` (default) picks one of nine hues from the name, so the same person always gets the
   * same colour and neighbours are easy to tell apart. `'accent'` and `'neutral'` use one colour for everyone.
   */
  tone?: 'auto' | 'accent' | 'neutral';
  /** Optional presence dot rendered at the bottom-end corner. */
  status?: AvatarStatus;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

// OKLCH hues spread around the wheel; data.css mixes each with the surface and text colours (5.3:1 or more).
const AVATAR_HUES = [25, 55, 85, 145, 185, 220, 255, 290, 330];
const avatarHue = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_HUES[Math.abs(hash) % AVATAR_HUES.length]!;
};

/** A picture of a person or entity, falling back to initials. */
export const Avatar = /* @__PURE__ */ React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, name, size = 'md', shape = 'circle', tone = 'auto', status, className, style, ...rest },
  ref,
) {
  const locale = useLocaleOverrides();
  const [state, setState] = React.useState<{ src?: string; status: 'loading' | 'loaded' | 'error'; showFallback: boolean }>(() => ({
    src,
    status: src ? 'loading' : 'error',
    showFallback: !src,
  }));
  const current = state.src === src ? state : { src, status: src ? ('loading' as const) : ('error' as const), showFallback: !src };

  React.useEffect(() => {
    if (!src) return;
    const timer = window.setTimeout(() => {
      setState((prev) =>
        prev.src === src && prev.status === 'loaded'
          ? prev
          : { src, status: prev.src === src ? prev.status : 'loading', showFallback: true },
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [src]);

  const toneStyle = tone === 'auto' ? ({ '--_hue': avatarHue(name), ...style } as React.CSSProperties) : style;
  const statusMap = locale.presenceStatus ?? { online: 'Online', busy: 'Busy', away: 'Away', offline: 'Offline' };

  return (
    <span
      ref={ref}
      className={cx('ui-avatar', className)}
      data-size={size}
      data-shape={shape}
      data-tone={tone}
      data-status={status}
      style={toneStyle}
      {...rest}
    >
      {src && current.status !== 'error' ? (
        <img
          className="ui-avatar__image"
          src={src}
          alt={status ? `${name} (${statusMap[status]})` : name}
          hidden={current.status !== 'loaded'}
          onLoad={() => setState({ src, status: 'loaded', showFallback: false })}
          onError={() => setState({ src, status: 'error', showFallback: true })}
        />
      ) : null}
      {current.status !== 'loaded' && current.showFallback ? (
        <span className="ui-avatar__fallback">
          <span aria-hidden="true">{initials(name)}</span>
          <span className="ui-visually-hidden">{status ? `${name} (${statusMap[status]})` : name}</span>
        </span>
      ) : null}
      {status ? <span aria-hidden="true" className="ui-avatar__status" data-status={status} /> : null}
    </span>
  );
});

/* ---------- AvatarGroup ---------- */
export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `Avatar` elements. */
  children: React.ReactNode;
  /** Show at most this many avatars; the rest are counted in a final "+N" avatar. */
  max?: number;
  /** Size for every avatar that doesn't set its own. Default `'md'`. */
  size?: AvatarProps['size'];
}

/**
 * Overlapping row of avatars, e.g. the members of a project. Give it an `aria-label` that names the group.
 * The ring between avatars uses `--ui-avatar-group-ring` (default: the raised surface colour).
 */
export const AvatarGroup = /* @__PURE__ */ React.forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { children, max, size = 'md', className, ...rest },
  ref,
) {
  const locale = useLocaleOverrides();
  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<AvatarProps>[];
  const shown = max !== undefined && max >= 0 && items.length > max ? items.slice(0, max) : items;
  const surplus = items.length - shown.length;
  return (
    <div ref={ref} role="group" className={cx('ui-avatar-group', className)} data-size={size} {...rest}>
      {shown.map((child) => React.cloneElement(child, { size: child.props.size ?? size }))}
      {surplus > 0 ? (
        <span className="ui-avatar ui-avatar-group__surplus" data-size={size} data-shape="circle" data-tone="neutral">
          <span className="ui-avatar__fallback">
            <span aria-hidden="true">+{surplus}</span>
            <span className="ui-visually-hidden">{locale.moreItems?.(surplus) ?? `${surplus} more`}</span>
          </span>
        </span>
      ) : null}
    </div>
  );
});

/* ---------- Badge ---------- */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  /** `subtle` (tinted) or `solid`. Default `'subtle'`. */
  variant?: 'subtle' | 'solid' | 'outline';
  size?: 'sm' | 'md';
}

/** A short status label or count. Not interactive. */
export const Badge = /* @__PURE__ */ React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', variant = 'subtle', size = 'md', className, ...rest },
  ref,
) {
  return <span ref={ref} className={cx('ui-badge', className)} data-tone={tone} data-variant={variant} data-size={size} {...rest} />;
});

/* ---------- Tag ---------- */
export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeProps['tone'];
  /** Shows a remove button. */
  onRemove?: () => void;
  /** Accessible label for the remove button. Default: the locale's `removeItem(children)` if children is a string. */
  removeLabel?: string;
  disabled?: boolean;
}

/** A keyword or filter value that the user can often remove. */
export const Tag = /* @__PURE__ */ React.forwardRef<HTMLSpanElement, TagProps>(function Tag(
  { tone = 'neutral', onRemove, removeLabel, disabled, className, children, ...rest },
  ref,
) {
  const locale = useLocaleOverrides();
  const label = removeLabel ?? (typeof children === 'string' ? (locale.removeItem ?? ((s: string) => `Remove ${s}`))(children) : (locale.dismiss ?? 'Dismiss'));
  return (
    <span ref={ref} className={cx('ui-tag', className)} data-tone={tone} data-disabled={disabled || undefined} {...rest}>
      <span className="ui-tag__label">{children}</span>
      {onRemove ? (
        <button type="button" className="ui-tag__remove" aria-label={label} disabled={disabled} onClick={onRemove}>
          <XIcon size={12} strokeWidth={2.5} />
        </button>
      ) : null}
    </span>
  );
});

/* ---------- Accordion ---------- */
type AccordionRootProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>;

const AccordionRoot = /* @__PURE__ */ React.forwardRef<HTMLDivElement, AccordionRootProps>(function Accordion({ className, ...rest }, ref) {
  return <AccordionPrimitive.Root ref={ref} className={cx('ui-accordion', className)} {...(rest as AccordionRootProps)} />;
});

export interface AccordionItemProps extends Omit<React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>, 'title'> {
  /** Header text. */
  title: React.ReactNode;
  /** Heading level for the header. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

const AccordionItem = /* @__PURE__ */ React.forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { title, headingLevel = 3, className, children, ...rest },
  ref,
) {
  const H = `h${headingLevel}` as 'h3';
  return (
    <AccordionPrimitive.Item ref={ref} className={cx('ui-accordion__item', className)} {...rest}>
      <AccordionPrimitive.Header asChild>
        <H className="ui-accordion__header">
          <AccordionPrimitive.Trigger className="ui-accordion__trigger">
            <span>{title}</span>
            <ChevronDownIcon size="sm" className="ui-icon ui-accordion__chevron" />
          </AccordionPrimitive.Trigger>
        </H>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="ui-accordion__content">
        <div className="ui-accordion__content-inner">{children}</div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
});

/**
 * Stacked sections that expand to show more.
 * `<Accordion type="single" collapsible><Accordion.Item value="a" title="…">…</Accordion.Item></Accordion>`
 */
export const Accordion = /* @__PURE__ */ Object.assign(AccordionRoot, { Item: AccordionItem });

/* ---------- EmptyState ---------- */
export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Icon or illustration. Default: an inbox icon. */
  icon?: React.ReactNode;
  /** Primary next step, usually a Button. */
  action?: React.ReactNode;
}

/** Explains why there is nothing here and what to do next. */
export const EmptyState = /* @__PURE__ */ React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, icon, action, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('ui-empty', className)} {...rest}>
      <div className="ui-empty__icon" aria-hidden="true">
        {icon ?? <InboxIcon size={32} strokeWidth={1.5} />}
      </div>
      <p className="ui-empty__title">{title}</p>
      {description ? <p className="ui-empty__description">{description}</p> : null}
      {action ? <div className="ui-empty__action">{action}</div> : null}
    </div>
  );
});

/* ---------- Table ---------- */
export interface TableColumn<T> {
  key: string;
  header: React.ReactNode;
  /** Cell renderer. Default: `row[key]`. */
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: 'start' | 'center' | 'end';
  width?: number | string;
  /** Narrowest width in px a resizable column can be dragged to. Default `64`. */
  minWidth?: number;
  /** Set `false` to keep this column at its width when `resizableColumns` is on. */
  resizable?: boolean;
  /** Plain-text name for screen-reader labels when `header` is not a string (e.g. "Resize Status column"). */
  label?: string;
}

export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}

export interface TableProps<T> extends Omit<React.TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  /** Required accessible caption; hide it visually with `hideCaption`. */
  caption: string;
  hideCaption?: boolean;
  sort?: TableSort | null;
  onSortChange?: (sort: TableSort | null) => void;
  /** Selected row keys. Passing this adds a checkbox column. */
  selection?: Set<string>;
  onSelectionChange?: (selection: Set<string>) => void;
  /** Name of each row for screen readers, used in "Select <name>". Default: its key. */
  rowLabel?: (row: T) => string;
  /** Row height 36 / 48 px. Default `'default'`. */
  density?: 'compact' | 'default';
  /** Keep the header in view while the rows scroll (the table scrolls inside a box up to `--ui-table-max-height`). */
  stickyHeader?: boolean;
  /** Keep the first column (and the selection and expand columns before it) in view while the table scrolls sideways. */
  pinFirstColumn?: boolean;
  /** Drag the edge of a header, or focus it and press the arrow keys, to change a column's width. */
  resizableColumns?: boolean;
  /** Column widths in px by key (controlled). Widths a user drags are reported through `onColumnWidthsChange`. */
  columnWidths?: Record<string, number>;
  defaultColumnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** Content shown under a row when it is expanded. Adds a show/hide button at the start of each row. */
  renderExpanded?: (row: T) => React.ReactNode;
  /** Keys of the expanded rows (controlled). */
  expanded?: Set<string>;
  defaultExpanded?: Set<string>;
  onExpandedChange?: (expanded: Set<string>) => void;
  /**
   * Render only the rows in view, for long lists without pagination. The table scrolls inside a box up to
   * `--ui-table-max-height` with a sticky header; rows keep the density's height, so expanded rows are not shown.
   */
  virtualize?: boolean;
  loading?: boolean;
  /** Shown when `data` is empty and not loading. */
  emptyState?: React.ReactNode;
  onRowClick?: (row: T) => void;
}

const NO_WIDTHS: Record<string, number> = {};
const NO_KEYS = new Set<string>();
const SELECT_WIDTH = 48;
const EXPAND_WIDTH = 44;
const OVERSCAN = 6;

const columnName = <T,>(col: TableColumn<T>) => col.label ?? (typeof col.header === 'string' ? col.header : col.key);

/** Rows of records with optional sorting, selection, resizable and pinned columns, expandable and virtualised rows. */
export function Table<T>({
  columns, data, rowKey, caption, hideCaption, sort, onSortChange, selection, onSelectionChange, rowLabel,
  density = 'default', stickyHeader, pinFirstColumn, resizableColumns, columnWidths, defaultColumnWidths = NO_WIDTHS,
  onColumnWidthsChange, renderExpanded, expanded: expandedProp, defaultExpanded = NO_KEYS, onExpandedChange, virtualize,
  loading, emptyState, onRowClick, className, style, ...rest
}: TableProps<T>) {
  const locale = useLocaleOverrides();
  const baseId = React.useId();
  const [widths, setWidths] = useControllableState(columnWidths, defaultColumnWidths, onColumnWidthsChange);
  const [expanded, setExpanded] = useControllableState(expandedProp, defaultExpanded, onExpandedChange);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const tableRef = React.useRef<HTMLTableElement>(null);
  const [scroll, setScroll] = React.useState({ top: 0, height: 480 });
  const [rowHeight, setRowHeight] = React.useState(density === 'compact' ? 36 : 48);

  const selectable = selection !== undefined;
  const expandable = Boolean(renderExpanded) && !virtualize;
  const keys = data.map(rowKey);
  const selectedCount = selectable ? keys.filter((k) => selection.has(k)).length : 0;
  const allState: boolean | 'indeterminate' =
    selectedCount === 0 ? false : selectedCount === keys.length ? true : 'indeterminate';
  const colCount = columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0);
  const fixedLayout = Object.keys(widths).length > 0;
  const rtl = () => wrapRef.current?.closest('[dir]')?.getAttribute('dir') === 'rtl';

  // Pinned cells stick at the inline start, after any pinned leading columns.
  const pinStart = (expandable ? EXPAND_WIDTH : 0) + (selectable ? SELECT_WIDTH : 0);
  const pin = (offset: number, edge = false): React.TdHTMLAttributes<HTMLTableCellElement> =>
    pinFirstColumn ? { 'data-pinned': edge ? 'edge' : '', style: { insetInlineStart: offset } } as React.TdHTMLAttributes<HTMLTableCellElement> : {};

  const toggleSort = (key: string) => {
    if (!onSortChange) return;
    if (!sort || sort.key !== key) onSortChange({ key, direction: 'asc' });
    else if (sort.direction === 'asc') onSortChange({ key, direction: 'desc' });
    else onSortChange(null);
  };
  const toggleRow = (key: string) => {
    if (!selection || !onSelectionChange) return;
    const next = new Set(selection);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange(next);
  };
  const toggleExpanded = (key: string) => {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpanded(next);
  };

  /** Current widths of every column, measured once so the first resize keeps the layout the browser chose. */
  const measuredWidths = () => {
    if (fixedLayout) return widths;
    const measured: Record<string, number> = {};
    tableRef.current?.querySelectorAll<HTMLTableCellElement>('thead th[data-key]').forEach((th) => {
      measured[th.dataset.key!] = Math.ceil(th.getBoundingClientRect().width);
    });
    return measured;
  };
  const resizeTo = (col: TableColumn<T>, base: Record<string, number>, width: number) =>
    setWidths({ ...base, [col.key]: Math.max(col.minWidth ?? 64, Math.round(width)) });

  const onResizeKey = (col: TableColumn<T>) => (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 50 : 10;
    const grow = event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0;
    if (!grow) return;
    event.preventDefault();
    const base = measuredWidths();
    resizeTo(col, base, (base[col.key] ?? 120) + (rtl() ? -grow : grow));
  };
  const onResizeStart = (col: TableColumn<T>) => (event: React.PointerEvent<HTMLElement>) => {
    event.preventDefault();
    const handle = event.currentTarget;
    handle.setPointerCapture?.(event.pointerId);
    const base = measuredWidths();
    const startX = event.clientX;
    const start = base[col.key] ?? 120;
    const flip = rtl() ? -1 : 1;
    const move = (e: PointerEvent) => resizeTo(col, base, start + (e.clientX - startX) * flip);
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  };

  // Virtualised rows: render the window in view plus a few on each side, with spacers keeping the scroll height.
  React.useLayoutEffect(() => {
    if (!virtualize) return;
    const wrap = wrapRef.current;
    const row = tableRef.current?.querySelector<HTMLTableRowElement>('tbody tr[data-row]');
    if (row?.offsetHeight) setRowHeight(row.offsetHeight);
    // Reading scrollTop here also picks up the browser clamping it when the data shrinks (say, after a search).
    if (wrap?.clientHeight) {
      setScroll((prev) => (prev.height === wrap.clientHeight && prev.top === wrap.scrollTop ? prev : { top: wrap.scrollTop, height: wrap.clientHeight }));
    }
  }, [virtualize, density, data.length]);
  const perView = Math.ceil(scroll.height / rowHeight);
  // Clamped to the data, so a stale scroll offset past the end still renders the last rows rather than none.
  const firstInView = Math.max(0, Math.min(Math.floor(scroll.top / rowHeight), data.length - perView));
  const windowStart = virtualize ? Math.max(0, firstInView - OVERSCAN) : 0;
  const windowEnd = virtualize ? Math.min(data.length, firstInView + perView + 1 + OVERSCAN) : data.length;
  const visible = virtualize ? data.slice(windowStart, windowEnd) : data;
  const spacer = (rows: number, key: string) =>
    rows > 0 ? (
      <tr key={key} className="ui-table__spacer" aria-hidden="true">
        <td colSpan={colCount} style={{ height: rows * rowHeight }} />
      </tr>
    ) : null;

  const totalWidth = fixedLayout
    ? columns.reduce((sum, col) => sum + (widths[col.key] ?? (typeof col.width === 'number' ? col.width : 120)), pinStart)
    : undefined;

  return (
    // A virtualised table scrolls inside its wrapper, so the wrapper (a labelled region) takes focus to scroll it.
    <div
      ref={wrapRef}
      className="ui-table-wrap"
      data-sticky={stickyHeader || virtualize || undefined}
      data-pinned={pinFirstColumn || undefined}
      tabIndex={virtualize ? 0 : undefined}
      role={virtualize ? 'region' : undefined}
      aria-label={virtualize ? caption : undefined}
      onScroll={virtualize ? (e) => setScroll({ top: e.currentTarget.scrollTop, height: e.currentTarget.clientHeight }) : undefined}
    >
      <table
        ref={tableRef}
        className={cx('ui-table', className)}
        data-density={density}
        data-layout={fixedLayout ? 'fixed' : undefined}
        aria-busy={loading || undefined}
        aria-rowcount={virtualize ? data.length + 1 : undefined}
        style={totalWidth ? { width: totalWidth, ...style } : style}
        {...rest}
      >
        <caption className={hideCaption ? 'ui-visually-hidden' : 'ui-table__caption'}>
          {/* Sticky, so the caption stays in view while a wide table scrolls sideways. */}
          <span>{caption}</span>
        </caption>
        <thead>
          <tr aria-rowindex={virtualize ? 1 : undefined}>
            {expandable ? (
              <th scope="col" className="ui-table__expand" {...pin(0)}>
                <span className="ui-visually-hidden">{locale.details ?? 'Details'}</span>
              </th>
            ) : null}
            {selectable ? (
              <th scope="col" className="ui-table__select" {...pin(expandable ? EXPAND_WIDTH : 0)}>
                <Checkbox
                  aria-label={locale.selectAll ?? 'Select all rows'}
                  checked={allState}
                  disabled={!keys.length}
                  onCheckedChange={() => onSelectionChange?.(allState === true ? new Set() : new Set(keys))}
                />
              </th>
            ) : null}
            {columns.map((col, index) => {
              const active = sort?.key === col.key ? sort.direction : undefined;
              const width = widths[col.key] ?? col.width;
              const pinned = index === 0 ? pin(pinStart, true) : {};
              return (
                <th
                  key={col.key}
                  scope="col"
                  data-key={col.key}
                  data-align={col.align}
                  {...pinned}
                  style={{ ...pinned.style, width }}
                  aria-sort={col.sortable ? (active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : 'none') : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className="ui-table__sort" onClick={() => toggleSort(col.key)}>
                      {col.header}
                      <span className="ui-table__sort-icon" data-active={active ? '' : undefined} aria-hidden="true">
                        {active === 'desc' ? <ArrowDownIcon size={14} /> : <ArrowUpIcon size={14} />}
                      </span>
                    </button>
                  ) : (
                    col.header
                  )}
                  {resizableColumns && col.resizable !== false ? (
                    // A focusable separator is the ARIA pattern for a resize handle; its value is the width in px.
                    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
                    <span
                      className="ui-table__resize"
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={(locale.resizeColumn ?? ((n: string) => `Resize ${n} column`))(columnName(col))}
                      aria-valuenow={typeof width === 'number' ? width : undefined}
                      aria-valuemin={col.minWidth ?? 64}
                      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                      tabIndex={0}
                      onPointerDown={onResizeStart(col)}
                      onKeyDown={onResizeKey(col)}
                    />
                  ) : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: Math.max(3, Math.min(data.length, 8)) }, (_, i) => (
              <tr key={`sk-${i}`} aria-hidden="true">
                {Array.from({ length: colCount }, (_, j) => (
                  <td key={j}>
                    <Skeleton width={j === 0 && selectable ? 18 : '70%'} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="ui-table__empty">
                {emptyState ?? <EmptyState title={locale.empty ?? 'No data'} />}
              </td>
            </tr>
          ) : (
            <>
              {spacer(windowStart, 'before')}
              {visible.map((row, offset) => {
                const index = windowStart + offset;
                const key = rowKey(row);
                const isSelected = selection?.has(key) ?? false;
                const isExpanded = expandable && expanded.has(key);
                const detailId = `${baseId}-detail-${index}`;
                const name = rowLabel ? rowLabel(row) : key;
                return (
                  <React.Fragment key={key}>
                    <tr
                      data-row=""
                      aria-rowindex={virtualize ? index + 2 : undefined}
                      data-selected={isSelected || undefined}
                      data-expanded={isExpanded || undefined}
                      data-clickable={onRowClick ? '' : undefined}
                      tabIndex={onRowClick ? 0 : undefined}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                      onKeyDown={
                        onRowClick
                          ? (e) => {
                              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                e.preventDefault();
                                onRowClick(row);
                              }
                            }
                          : undefined
                      }
                    >
                      {expandable ? (
                        <td className="ui-table__expand" onClick={(e) => e.stopPropagation()} {...pin(0)}>
                          <button
                            type="button"
                            className="ui-table__expand-button"
                            aria-expanded={isExpanded}
                            aria-controls={isExpanded ? detailId : undefined}
                            aria-label={(locale.showDetails ?? ((n: string) => `Details for ${n}`))(name)}
                            onClick={() => toggleExpanded(key)}
                          >
                            <ChevronRightIcon size="sm" className="ui-icon" />
                          </button>
                        </td>
                      ) : null}
                      {selectable ? (
                        <td className="ui-table__select" onClick={(e) => e.stopPropagation()} {...pin(expandable ? EXPAND_WIDTH : 0)}>
                          <Checkbox
                            aria-label={(locale.selectRow ?? ((n: string) => `Select ${n}`))(name)}
                            checked={isSelected}
                            onCheckedChange={() => toggleRow(key)}
                          />
                        </td>
                      ) : null}
                      {columns.map((col, c) => (
                        <td key={col.key} data-align={col.align} {...(c === 0 ? pin(pinStart, true) : {})}>
                          {col.cell ? col.cell(row) : String((row as Record<string, unknown>)[col.key] ?? '')}
                        </td>
                      ))}
                    </tr>
                    {isExpanded ? (
                      <tr className="ui-table__detail" id={detailId}>
                        <td colSpan={colCount}>{renderExpanded!(row)}</td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })}
              {spacer(data.length - windowEnd, 'after')}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}
