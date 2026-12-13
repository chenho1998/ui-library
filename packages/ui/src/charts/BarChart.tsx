import * as React from 'react';
import {
  ChartFrame,
  at,
  axisFormat,
  barPath,
  formatNumber,
  niceTicks,
  resolveSeries,
  textWidth,
  toNumber,
  type ChartBaseProps,
  type ChartDatum,
  type ChartSeries,
  type PlotLayout,
} from './core';

export interface BarChartProps extends ChartBaseProps {
  /** One row per category. */
  data: ChartDatum[];
  /** Key of the category name in each row. */
  index: string;
  /** The series to draw, in legend order. One series draws one bar per category. */
  series: ChartSeries[];
  /** Heading of the category column in the table view. Defaults to `index`. */
  indexLabel?: string;
  /** Bars grow right from the left axis instead of up from the bottom; better for many or long category names. */
  horizontal?: boolean;
  /** Stack the series into one bar per category. Default `false` (side by side). */
  stacked?: boolean;
  /** Print the value at the end of each bar (the total, when stacked). Default `false`. */
  showValues?: boolean;
  /** Total height in px, axis labels included. Default `240`, or 36px per category when horizontal. */
  height?: number;
  /** Formats values in the tooltip, table and bar-end labels. Default: grouped digits (1,284). */
  valueFormat?: (value: number) => string;
  /** Formats category names. Default `String`. */
  indexFormat?: (value: unknown) => string;
}

const GAP = 2;
const MAX_THICKNESS = 24;
const PAD = 8;
const AXIS_BAND = 28;
const MAX_LABEL = 140;

/** Shortens a category name to fit `max` px, ending with an ellipsis. */
function fit(text: string, max: number) {
  if (textWidth(text) <= max) return text;
  const chars = Math.max(1, Math.floor(max / 6.8) - 1);
  return `${text.slice(0, chars)}…`;
}

/** Bars per category: side by side, or stacked (positives up from zero, negatives down). */
export const BarChart = /* @__PURE__ */ React.forwardRef<HTMLElement, BarChartProps>(function BarChart(
  {
    data,
    index,
    series,
    indexLabel,
    horizontal = false,
    stacked = false,
    showValues = false,
    height: heightProp,
    valueFormat = formatNumber,
    indexFormat = String,
    legend,
    ...rest
  },
  ref,
) {
  const resolved = React.useMemo(() => resolveSeries(series), [series]);
  const values = React.useMemo(() => resolved.map((s) => data.map((row) => toNumber(row[s.key]))), [resolved, data]);
  const names = data.map((row) => indexFormat(row[index]));
  const height = heightProp ?? (horizontal ? data.length * 36 + AXIS_BAND : 240);

  // Each bar's extent along the value axis: [from, to] in data units.
  const extents = React.useMemo(() => {
    if (!stacked) return values.map((column) => column.map((v) => (v === null ? null : ([0, v] as const))));
    const up = data.map(() => 0);
    const down = data.map(() => 0);
    return values.map((column) =>
      column.map((v, i) => {
        if (v === null || v === 0) return null;
        const pile = v > 0 ? up : down;
        const from = at(pile, i);
        pile[i] = from + v;
        return [from, from + v] as const;
      }),
    );
  }, [values, stacked, data]);
  /** How far the bars of category i reach in the positive direction (0 when none do). */
  const reach = (i: number) => Math.max(0, ...extents.map((c) => { const e = c[i]; return e ? Math.max(e[0], e[1]) : 0; }));
  const totals = data.map((_, i) => values.reduce((sum, column) => sum + (column[i] ?? 0), 0));

  const describe = (i: number) => ({
    title: at(names, i),
    rows: resolved.map((s, si) => {
      const v = at(at(values, si), i);
      return { label: s.label, color: s.color, value: v === null ? '–' : valueFormat(v) };
    }),
  });
  const table = {
    head: [indexLabel ?? index, ...resolved.map((s) => s.label)],
    rows: data.map((_, i) => [at(names, i), ...values.map((column) => (column[i] === null ? '–' : valueFormat(column[i]!)))]),
  };

  const layout = (width: number, active: number | null): PlotLayout => {
    const ends = extents.flat().flatMap((e) => (e ? [e[0], e[1]] : []));
    const ticks = niceTicks(Math.min(0, ...ends), Math.max(0, ...ends), horizontal ? Math.max(2, Math.floor(width / 160)) : Math.max(2, Math.floor((height - AXIS_BAND) / 48)));
    const v0 = at(ticks, 0);
    const v1 = at(ticks, ticks.length - 1);
    const tickFormat = axisFormat(ticks);
    const endLabel = (i: number, si: number) => valueFormat(stacked ? at(totals, i) : at(at(values, si), i)!);
    const printed = stacked ? totals : values.flat().filter((v): v is number => v !== null);
    const endRoom = showValues ? Math.max(0, ...printed.map((v) => textWidth(valueFormat(v)))) + 8 : 0;

    // Geometry along the category axis (bands) and the value axis (scale).
    const categoryStart = horizontal ? Math.min(MAX_LABEL, Math.max(...names.map(textWidth), 0)) + 12 : Math.ceil(Math.max(...ticks.map((t) => textWidth(tickFormat(t))))) + 12;
    const valueRange = horizontal
      ? { from: categoryStart, to: width - PAD - (showValues ? endRoom : textWidth(tickFormat(v1)) / 2) }
      : { from: height - AXIS_BAND, to: PAD + (showValues ? 18 : 0) };
    const scale = (v: number) => valueRange.from + ((v - v0) / (v1 - v0 || 1)) * (valueRange.to - valueRange.from);
    const zero = scale(0);
    const bandStart = horizontal ? PAD / 2 : categoryStart;
    const bandLength = horizontal ? height - AXIS_BAND - PAD / 2 : width - categoryStart - PAD;
    const n = Math.max(1, data.length);
    const band = bandLength / n;
    const k = stacked ? 1 : resolved.length;
    const thickness = Math.max(1, Math.min(MAX_THICKNESS, (band * 0.72 - GAP * (k - 1)) / Math.max(1, k)));
    const group = k * thickness + (k - 1) * GAP;
    const across = (i: number, si: number) => bandStart + i * band + (band - group) / 2 + (stacked ? 0 : si * (thickness + GAP));

    const bars: React.ReactNode[] = [];
    extents.forEach((column, si) =>
      column.forEach((extent, i) => {
        if (!extent) return;
        const [from, to] = extent;
        // The outermost segment in its direction gets the rounded end; inner ones leave a 2px surface gap.
        const outer = !stacked || !extents.slice(si + 1).some((c) => { const e = c[i]; return e && Math.sign(e[1] - e[0]) === Math.sign(to - from); });
        const start = scale(from);
        let end = scale(to);
        if (!outer) end -= Math.sign(end - start) * Math.min(GAP, Math.abs(end - start) / 2);
        const d = barPath(horizontal, across(i, si), thickness, start, end, outer);
        if (d) bars.push(<path key={`${si}-${i}`} className="ui-chart__bar" d={d} fill={at(resolved, si).color} />);
      }),
    );

    const labelEvery = horizontal ? 1 : Math.max(1, Math.ceil((Math.max(...names.map(textWidth), 0) + 12) / band));
    const content = (
      <svg width={width} height={height} aria-hidden focusable="false">
        {active !== null ? (
          <rect
            className="ui-chart__band"
            {...(horizontal
              ? { x: categoryStart, width: Math.max(0, width - categoryStart), y: bandStart + active * band, height: band }
              : { x: bandStart + active * band, width: band, y: PAD, height: Math.max(0, height - AXIS_BAND - PAD) })}
            rx={4}
          />
        ) : null}
        <g className="ui-chart__grid">
          {ticks.map((t) => {
            const p = Math.round(scale(t)) + 0.5;
            return horizontal ? (
              <line key={t} x1={p} x2={p} y1={PAD / 2} y2={height - AXIS_BAND} />
            ) : (
              <line key={t} x1={categoryStart} x2={width - PAD} y1={p} y2={p} />
            );
          })}
        </g>
        {bars}
        {horizontal ? (
          <line className="ui-chart__axis" x1={Math.round(zero) + 0.5} x2={Math.round(zero) + 0.5} y1={PAD / 2} y2={height - AXIS_BAND} />
        ) : (
          <line className="ui-chart__axis" x1={categoryStart} x2={width - PAD} y1={Math.round(zero) + 0.5} y2={Math.round(zero) + 0.5} />
        )}
        <g>
          {ticks.map((t) =>
            horizontal ? (
              <text key={t} className="ui-chart__tick" x={scale(t)} y={height - AXIS_BAND + 18} textAnchor="middle">
                {tickFormat(t)}
              </text>
            ) : (
              <text key={t} className="ui-chart__tick" x={categoryStart - 8} y={scale(t)} textAnchor="end" dominantBaseline="middle">
                {tickFormat(t)}
              </text>
            ),
          )}
          {names.map((name, i) =>
            horizontal ? (
              <text key={i} className="ui-chart__tick" x={categoryStart - 8} y={bandStart + (i + 0.5) * band} textAnchor="end" dominantBaseline="middle">
                {fit(name, MAX_LABEL)}
              </text>
            ) : i % labelEvery ? null : (
              <text key={i} className="ui-chart__tick" x={bandStart + (i + 0.5) * band} y={height - AXIS_BAND + 18} textAnchor="middle">
                {name}
              </text>
            ),
          )}
        </g>
        {showValues
          ? data.map((_, i) =>
              (stacked ? [0] : resolved.map((__, si) => si)).map((si) => {
                const v = stacked ? at(totals, i) : at(at(values, si), i);
                if (v === null) return null;
                const tip = scale(stacked ? reach(i) : v);
                const mid = across(i, si) + thickness / 2;
                const negative = !stacked && v < 0;
                return horizontal ? (
                  <text key={`${i}-${si}`} className="ui-chart__value" x={tip + (negative ? -6 : 6)} y={mid} textAnchor={negative ? 'end' : 'start'} dominantBaseline="middle">
                    {endLabel(i, si)}
                  </text>
                ) : (
                  <text key={`${i}-${si}`} className="ui-chart__value" x={mid} y={tip + (negative ? 14 : -6)} textAnchor="middle">
                    {endLabel(i, si)}
                  </text>
                );
              }),
            )
          : null}
      </svg>
    );

    return {
      content,
      count: data.length,
      indexAt: (px, py) => {
        const along = horizontal ? py : px;
        const i = Math.floor((along - bandStart) / band);
        return i >= 0 && i < data.length ? i : null;
      },
      anchor: (i) => {
        const tip = reach(i);
        // Beside the hovered category, so the tooltip never covers its bars or their values.
        return horizontal
          ? { x: scale(tip) + endRoom, y: bandStart + (i + 0.5) * band }
          : { x: bandStart + (i + 0.5) * band, y: scale(tip), gap: band / 2 };
      },
    };
  };

  return (
    <ChartFrame
      ref={ref}
      kind={horizontal ? 'bar-horizontal' : 'bar'}
      legend={legend ?? resolved.length > 1}
      legendItems={resolved}
      legendShape="square"
      table={table}
      height={height}
      layout={layout}
      describe={describe}
      {...rest}
    />
  );
});
