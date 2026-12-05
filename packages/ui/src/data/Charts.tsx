import * as React from 'react';
import { cx, type Size } from '../utils';

export type ChartTone = 'accent' | 'success' | 'warning' | 'danger' | 'info';

/* =====================================================================
 * Sparkline
 * ===================================================================== */
export interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'children' | 'fill'> {
  /** Numeric series to plot. */
  data: number[];
  /** Semantic colour role. Default `'accent'`. */
  tone?: ChartTone;
  /** Width in px or CSS length (e.g. `'100%'`). Default `120`. */
  width?: number | string;
  /** Height in px. Default `36`. */
  height?: number;
  /** Fill the area beneath the trend line with a soft gradient. Default `true`. */
  fill?: boolean;
  /** Render a dot on the final value. Default `true`. */
  showEndDot?: boolean;
  /** Line thickness in px. Default `2`. */
  strokeWidth?: number;
  /** Accessible summary for screen readers; when omitted the chart is marked `aria-hidden`. */
  label?: string;
}

/** Compact, zero-dependency SVG trend line driven by `--ui-color-*` tokens. */
export const Sparkline = /* @__PURE__ */ React.forwardRef<SVGSVGElement, SparklineProps>(function Sparkline(
  {
    data,
    tone = 'accent',
    width = 120,
    height = 36,
    fill = true,
    showEndDot = true,
    strokeWidth = 2,
    label,
    className,
    ...rest
  },
  ref,
) {
  const gradId = `ui-spark-${React.useId().replace(/:/g, '')}`;
  const vw = 120;
  const vh = height;
  const pad = Math.max(3, strokeWidth + 1.5);

  const points = React.useMemo(() => {
    if (data.length === 0) return [];
    if (data.length === 1) return [{ x: vw / 2, y: vh / 2 }];
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const innerW = vw - pad * 2;
    const innerH = vh - pad * 2;
    return data.map((v, i) => ({
      x: Number((pad + (i / (data.length - 1)) * innerW).toFixed(2)),
      y: Number((pad + innerH - ((v - min) / span) * innerH).toFixed(2)),
    }));
  }, [data, vh, pad]);

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const areaPath =
    fill && points.length > 1 && first && last
      ? `${linePath} L${last.x},${vh - 1} L${first.x},${vh - 1} Z`
      : '';

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${vw} ${vh}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx('ui-sparkline', className)}
      data-tone={tone}
      {...rest}
    >
      {areaPath ? (
        <>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
        </>
      ) : null}
      {points.length > 1 ? (
        <path
          d={linePath}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {showEndDot && last ? <circle cx={last.x} cy={last.y} r={strokeWidth + 1} fill="currentColor" /> : null}
    </svg>
  );
});

/* =====================================================================
 * ProgressCircle
 * ===================================================================== */
export interface ProgressCircleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Current value (`0`..`max`); `null` renders an indeterminate spinning ring. */
  value?: number | null;
  max?: number;
  /** Preset (`sm` 36 · `md` 52 · `lg` 72 px) or explicit pixel diameter. Default `'md'`. */
  size?: Size | number;
  /** Stroke thickness in px. Defaults proportionally to `size`. */
  thickness?: number;
  /** Semantic colour role. Default `'accent'`. */
  tone?: ChartTone;
  /** Render the rounded percentage in the center when `children` is omitted. */
  showValue?: boolean;
  /** Accessible label read by assistive technology. */
  label?: string;
  /** Custom center content (overrides `showValue`). */
  children?: React.ReactNode;
}

const CIRCLE_PX: Record<Size, number> = { sm: 36, md: 52, lg: 72 };
const CIRCLE_STROKE: Record<Size, number> = { sm: 4, md: 5, lg: 6 };

/** Circular ring progress indicator with determinate percentage and indeterminate states. */
export const ProgressCircle = /* @__PURE__ */ React.forwardRef<HTMLDivElement, ProgressCircleProps>(
  function ProgressCircle(
    {
      value = null,
      max = 100,
      size = 'md',
      thickness,
      tone = 'accent',
      showValue = false,
      label,
      className,
      style,
      children,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) {
    const px = typeof size === 'number' ? size : CIRCLE_PX[size];
    const sw = thickness ?? (typeof size === 'number' ? Math.max(3, Math.round(size / 10)) : CIRCLE_STROKE[size]);
    const safeMax = max > 0 ? max : 100;
    const clamped = value === null ? null : Math.min(safeMax, Math.max(0, value));
    const pct = clamped === null ? null : Math.round((clamped / safeMax) * 100);
    const radius = (px - sw) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = pct === null ? circumference * 0.72 : circumference * (1 - pct / 100);
    const centerContent = children ?? (showValue && pct !== null ? `${pct}%` : null);

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped ?? undefined}
        aria-valuetext={pct === null ? undefined : `${pct}%`}
        aria-label={ariaLabel ?? label}
        data-tone={tone}
        data-size={typeof size === 'string' ? size : undefined}
        data-indeterminate={pct === null || undefined}
        className={cx('ui-progress-circle', className)}
        style={{ width: px, height: px, ...style }}
        {...rest}
      >
        <svg width={px} height={px} viewBox={`0 0 ${px} ${px}`} aria-hidden="true" className="ui-progress-circle__svg">
          <circle
            cx={px / 2}
            cy={px / 2}
            r={radius}
            fill="none"
            strokeWidth={sw}
            className="ui-progress-circle__track"
          />
          <circle
            cx={px / 2}
            cy={px / 2}
            r={radius}
            fill="none"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="ui-progress-circle__arc"
          />
        </svg>
        {centerContent !== null ? <span className="ui-progress-circle__label">{centerContent}</span> : null}
      </div>
    );
  },
);

/* =====================================================================
 * BarList
 * ===================================================================== */
export interface BarListItem {
  key?: string;
  /** Label rendered inside the proportional bar. */
  name: React.ReactNode;
  /** Numeric magnitude used to scale the bar against the maximum item. */
  value: number;
  /** Optional pre-formatted display string on the trailing edge. */
  valueLabel?: React.ReactNode;
  /** Optional URL turning the item label into a link. */
  href?: string;
  /** Optional leading icon before `name`. */
  icon?: React.ReactNode;
}

export interface BarListProps extends React.HTMLAttributes<HTMLDivElement> {
  items: BarListItem[];
  tone?: ChartTone;
  /** Sort items automatically or keep caller order (`'none'`). Default `'none'`. */
  sortOrder?: 'none' | 'descending' | 'ascending';
  /** Format numeric values when `item.valueLabel` is omitted. */
  formatValue?: (value: number) => React.ReactNode;
}

/** Ranked horizontal bar breakdown for analytics, top pages, endpoints or regional spend. */
export const BarList = /* @__PURE__ */ React.forwardRef<HTMLDivElement, BarListProps>(function BarList(
  { items, tone = 'accent', sortOrder = 'none', formatValue, className, ...rest },
  ref,
) {
  const formatter = React.useMemo(() => new Intl.NumberFormat(), []);
  const ordered = React.useMemo(() => {
    if (sortOrder === 'none') return items;
    const copy = [...items];
    copy.sort((a, b) => (sortOrder === 'descending' ? b.value - a.value : a.value - b.value));
    return copy;
  }, [items, sortOrder]);

  const maxVal = React.useMemo(() => Math.max(0, ...ordered.map((i) => i.value)), [ordered]);

  return (
    <div ref={ref} role="list" className={cx('ui-bar-list', className)} data-tone={tone} {...rest}>
      {ordered.map((item, idx) => {
        const pct = maxVal > 0 ? Math.max(2, Math.round((item.value / maxVal) * 100)) : 0;
        const formatted = item.valueLabel ?? (formatValue ? formatValue(item.value) : formatter.format(item.value));
        const content = (
          <>
            {item.icon ? <span className="ui-bar-list__icon" aria-hidden="true">{item.icon}</span> : null}
            <span className="ui-bar-list__name">{item.name}</span>
          </>
        );
        return (
          <div key={item.key ?? (typeof item.name === 'string' ? item.name : idx)} role="listitem" className="ui-bar-list__row">
            <div className="ui-bar-list__track">
              <div className="ui-bar-list__fill" style={{ width: `${pct}%` }} aria-hidden="true" />
              {item.href ? (
                <a href={item.href} className="ui-bar-list__label ui-bar-list__link">
                  {content}
                </a>
              ) : (
                <span className="ui-bar-list__label">{content}</span>
              )}
            </div>
            <span className="ui-bar-list__value">{formatted}</span>
          </div>
        );
      })}
    </div>
  );
});
