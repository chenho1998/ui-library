import * as React from 'react';
import { cx, mergeRefs } from '../utils';
import { useLocaleOverrides } from '../theme/ThemeProvider';
import { Toggle } from '../actions';

/* =====================================================================
 * Data and series
 * ===================================================================== */

/** One row of chart data: the `index` key names the category or date, the series keys hold numbers. */
export type ChartDatum = Record<string, unknown>;

export interface ChartSeries {
  /** Key of this series' value in each data row. */
  key: string;
  /** Name shown in the legend, tooltip and table. Defaults to `key`. */
  label?: string;
  /**
   * Any CSS colour. By default series take `--ui-color-chart-1` … `-8` in order (a fixed order checked for
   * colour-blind readers); series past the eighth are drawn in `--ui-color-chart-other`. Set it to keep a series'
   * colour when the list of series changes, e.g. after filtering.
   */
  color?: string;
}

export interface ResolvedSeries {
  key: string;
  label: string;
  color: string;
}

/** `list[i]` for an index known to be in range (the project type-checks every indexed read). */
export const at = <T,>(list: readonly T[], i: number): T => list[i] as T;

export function resolveSeries(series: ChartSeries[]): ResolvedSeries[] {
  return series.map((s, i) => ({
    key: s.key,
    label: s.label ?? s.key,
    color: s.color ?? (i < 8 ? `var(--ui-color-chart-${i + 1})` : 'var(--ui-color-chart-other)'),
  }));
}

/** The number in a cell, or null when it is missing or not a finite number (drawn as a gap). */
export function toNumber(value: unknown): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  return Number.isFinite(n) ? n : null;
}

/* =====================================================================
 * Scales and number formats
 * ===================================================================== */

/** Round tick values covering [min, max] with about `count` steps of 1, 2 or 5 × 10ⁿ. */
export function niceTicks(min: number, max: number, count: number): number[] {
  if (!(max > min)) {
    // A flat series (or all zeros): span from zero to the value, or 0–1.
    const v = Math.max(Math.abs(min), Math.abs(max)) || 1;
    return min < 0 || max < 0 ? niceTicks(-v, 0, count) : niceTicks(0, v, count);
  }
  const raw = (max - min) / Math.max(1, count);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const ratio = raw / magnitude;
  const step = (ratio >= 7.5 ? 10 : ratio >= 3.5 ? 5 : ratio >= 1.5 ? 2 : 1) * magnitude;
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);
  const ticks: number[] = [];
  for (let i = first; i <= last; i++) ticks.push(Number((i * step).toPrecision(12)));
  return ticks;
}

let fullFormat: Intl.NumberFormat | undefined;
let compactFormat: Intl.NumberFormat | undefined;
/** Default value format: grouped digits (1,284). */
export const formatNumber = (value: number) => (fullFormat ??= new Intl.NumberFormat()).format(value);
/** Axis ticks: in full under 10,000, compact (10K, 2.5M) on an axis that reaches it. One style per axis. */
export function axisFormat(ticks: number[]) {
  const compact = Math.max(...ticks.map(Math.abs)) >= 10000;
  return (value: number) =>
    compact ? (compactFormat ??= new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 })).format(value) : formatNumber(value);
}

/** Rough text width for 12px UI text, used to fit labels without measuring the DOM. */
export const textWidth = (text: string) => text.length * 6.8;

/* =====================================================================
 * Size
 * ===================================================================== */

/** Width used before layout and where the element has none (tests, hidden tabs). */
const FALLBACK_WIDTH = 480;

export function useElementWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.getBoundingClientRect().width) || FALLBACK_WIDTH);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/* =====================================================================
 * Frame: legend, table view, plot with tooltip and keyboard reading
 * ===================================================================== */

export interface TooltipContent {
  title: string;
  rows: Array<{ label: string; value: string; color: string }>;
}

export interface PlotLayout {
  /** The drawing, sized to the measured width. */
  content: React.ReactNode;
  /** How many positions the arrow keys step through (dates, categories or parts). */
  count: number;
  /** Position under the pointer, in px from the plot's top-left corner. */
  indexAt: (x: number, y: number) => number | null;
  /** Where the tooltip points for a position, in px from the plot's top-left corner; `gap` keeps it that far to the side. */
  anchor: (index: number) => { x: number; y: number; gap?: number };
}

export interface ChartBaseProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'title'> {
  /** What the chart shows, e.g. "Monthly revenue, 2026". Names the chart for screen readers and captions its table. */
  label: string;
  /** Show the legend. Default: when there are two or more series. */
  legend?: boolean;
  /**
   * Show the button that swaps the chart for a table of its values. Default `true`. The table is always in the page
   * for screen readers; the button shows it to everyone, which is how readers get exact values without hovering.
   */
  tableToggle?: boolean;
}

interface ChartFrameProps extends ChartBaseProps {
  kind: string;
  legendItems: Array<{ label: string; color: string }>;
  legendShape: 'line' | 'square';
  table: { head: string[]; rows: string[][] };
  /** Total height of the drawing in px, axis labels included. */
  height: number;
  /** Lays the plot out for a width. */
  layout: (width: number, active: number | null) => PlotLayout;
  /** Tooltip and screen-reader readout for a position. */
  describe: (index: number) => TooltipContent;
  /** Accessible name for the plot; defaults to `label`. */
  plotLabel?: string;
}

const visuallyHidden = 'ui-visually-hidden';

export const ChartFrame = /* @__PURE__ */ React.forwardRef<HTMLElement, ChartFrameProps>(function ChartFrame(
  { kind, label, plotLabel, legend, tableToggle = true, legendItems, legendShape, table, height, layout, describe, className, ...rest },
  forwardedRef,
) {
  const locale = useLocaleOverrides();
  const [ref, width] = useElementWidth<HTMLElement>();
  const [active, setActive] = React.useState<number | null>(null);
  const [readout, setReadout] = React.useState('');
  const [showTable, setShowTable] = React.useState(false);
  const plotRef = React.useRef<HTMLDivElement>(null);

  const setRefs = React.useMemo(() => mergeRefs(ref, forwardedRef), [ref, forwardedRef]);

  const plot = width === null ? null : layout(width, active);
  const count = plot?.count ?? 0;
  const tooltip = plot && active !== null && active < count ? describe(active) : null;
  const point = tooltip && plot ? plot.anchor(active!) : null;

  const announce = (index: number) => {
    const { title, rows } = describe(index);
    setReadout(`${title}: ${rows.map((r) => `${r.label} ${r.value}`).join(', ')}`);
  };
  const move = (index: number) => {
    const next = Math.min(count - 1, Math.max(0, index));
    setActive(next);
    announce(next);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!count) return;
    const current = active ?? -1;
    const keys: Record<string, number> = {
      ArrowRight: current + 1,
      ArrowDown: current + 1,
      ArrowLeft: active === null ? count - 1 : current - 1,
      ArrowUp: active === null ? count - 1 : current - 1,
      Home: 0,
      End: count - 1,
    };
    if (event.key in keys) {
      event.preventDefault();
      move(keys[event.key] ?? 0);
    } else if (event.key === 'Escape' && active !== null) {
      event.preventDefault();
      setActive(null);
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!plot || !plotRef.current) return;
    const box = plotRef.current.getBoundingClientRect();
    setActive(plot.indexAt(event.clientX - box.left, event.clientY - box.top));
  };

  const flip = point && width !== null && point.x > width * 0.6;
  const hint = locale.chartHint ?? 'Use the arrow keys to read the values.';

  return (
    <figure ref={setRefs} className={cx('ui-chart', className)} data-chart={kind} {...rest}>
      {legend || tableToggle ? (
        <div className="ui-chart__header">
          {legend ? (
            <ul className="ui-chart__legend">
              {legendItems.map((item) => (
                <li key={item.label} className="ui-chart__legend-item">
                  <span className="ui-chart__key" data-shape={legendShape} style={{ background: item.color }} aria-hidden />
                  {item.label}
                </li>
              ))}
            </ul>
          ) : null}
          {tableToggle ? (
            <Toggle size="sm" variant="outline" className="ui-chart__toggle" pressed={showTable} onPressedChange={setShowTable}>
              {locale.chartTable ?? 'Table'}
            </Toggle>
          ) : null}
        </div>
      ) : null}

      {/* A focusable group the arrow keys step through; each reading goes to the live region below and every value
          is also in the table, so no value depends on seeing the drawing. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        ref={plotRef}
        className="ui-chart__plot"
        role="group"
        aria-roledescription="chart"
        aria-label={`${plotLabel ?? label}. ${hint}`}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        hidden={showTable}
        style={{ height }}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
      >
        {plot?.content}
        {tooltip && point ? (
          <div
            className="ui-chart__tooltip ui-menu-surface"
            data-side={flip ? 'left' : 'right'}
            style={{ left: point.x + (flip ? -1 : 1) * (point.gap ?? 0), top: Math.max(point.y, 16) }}
            aria-hidden
          >
            <div className="ui-chart__tooltip-title">{tooltip.title}</div>
            {tooltip.rows.map((row) => (
              <div key={row.label} className="ui-chart__tooltip-row">
                <span className="ui-chart__key" data-shape="line" style={{ background: row.color }} />
                <span className="ui-chart__tooltip-value">{row.value}</span>
                <span className="ui-chart__tooltip-name">{row.label}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div className={visuallyHidden} aria-live="polite">
        {readout}
      </div>

      <div className={showTable ? 'ui-table-wrap ui-chart__table' : visuallyHidden}>
        <table className="ui-table" data-density="compact">
          <caption className={visuallyHidden}>{label}</caption>
          <thead>
            <tr>
              {table.head.map((cell, i) => (
                <th key={i} scope="col" data-align={i ? 'end' : undefined}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={i} data-align="end">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
});

/* =====================================================================
 * Shared drawing helpers
 * ===================================================================== */

/** A bar from `base` to `end` along its value axis, with a 4px rounded data end and a square baseline. */
export function barPath(
  horizontal: boolean,
  /** Position across the bar (left edge for columns, top edge for horizontal bars). */
  across: number,
  thickness: number,
  base: number,
  end: number,
  rounded: boolean,
) {
  const length = Math.abs(end - base);
  if (length < 0.5) return '';
  const r = rounded ? Math.min(4, thickness / 2, length) : 0;
  const dir = end >= base ? 1 : -1;
  if (!horizontal) {
    // Columns: the value axis runs up the screen, so `end` is the bar's far y.
    const x0 = across;
    const x1 = across + thickness;
    const sweep = dir < 0 ? 1 : 0;
    return r
      ? `M${x0},${base}V${end - dir * r}A${r},${r} 0 0 ${sweep} ${x0 + r},${end}H${x1 - r}A${r},${r} 0 0 ${sweep} ${x1},${end - dir * r}V${base}Z`
      : `M${x0},${base}V${end}H${x1}V${base}Z`;
  }
  const y0 = across;
  const y1 = across + thickness;
  const sweep = dir > 0 ? 1 : 0;
  return r
    ? `M${base},${y0}H${end - dir * r}A${r},${r} 0 0 ${sweep} ${end},${y0 + r}V${y1 - r}A${r},${r} 0 0 ${sweep} ${end - dir * r},${y1}H${base}Z`
    : `M${base},${y0}H${end}V${y1}H${base}Z`;
}
