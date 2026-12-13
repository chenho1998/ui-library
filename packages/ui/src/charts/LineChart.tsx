import * as React from 'react';
import {
  ChartFrame,
  at,
  axisFormat,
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

export interface LineChartProps extends ChartBaseProps {
  /** Rows of data in order along the x-axis. */
  data: ChartDatum[];
  /** Key of the x value (a date or category) in each row. */
  index: string;
  /** The series to draw, in legend order. */
  series: ChartSeries[];
  /** Heading of the x column in the table view. Defaults to `index`. */
  indexLabel?: string;
  /** Total height in px, axis labels included. Default `240`. */
  height?: number;
  /** Formats values in the tooltip and table. Default: grouped digits (1,284). */
  valueFormat?: (value: number) => string;
  /** Formats x values on the axis, in the tooltip and in the table. Default `String`. */
  indexFormat?: (value: unknown) => string;
  /** Lowest value on the y-axis. Default: 0, or the lowest value when it is below 0. */
  yMin?: number;
  /** Highest value on the y-axis. Default: the highest value. */
  yMax?: number;
}

export interface AreaChartProps extends LineChartProps {
  /** Stack the series on top of each other, so the top edge shows their total. Default `false`. */
  stacked?: boolean;
}

const PAD_TOP = 8;
const PAD_RIGHT = 8;
const AXIS_BAND = 28;

function useCartesian(props: AreaChartProps, kind: 'line' | 'area') {
  const { data, index, series, indexLabel, valueFormat = formatNumber, indexFormat = String, yMin, yMax, stacked = false } = props;
  const resolved = React.useMemo(() => resolveSeries(series), [series]);
  // values[s][i] is series s at row i; tops are the drawn heights (running totals when stacked).
  const values = React.useMemo(() => resolved.map((s) => data.map((row) => toNumber(row[s.key]))), [resolved, data]);
  const tops = React.useMemo(() => {
    if (!stacked) return values;
    const running = data.map(() => 0);
    return values.map((column) => column.map((v, i) => (running[i] = at(running, i) + (v ?? 0))));
  }, [values, stacked, data]);

  const describe = (i: number) => ({
    title: indexFormat(data[i]?.[index]),
    rows: resolved.map((s, si) => {
      const v = at(at(values, si), i);
      return { label: s.label, color: s.color, value: v === null ? '–' : valueFormat(v) };
    }),
  });

  const table = {
    head: [indexLabel ?? index, ...resolved.map((s) => s.label)],
    rows: data.map((row, i) => [indexFormat(row[index]), ...values.map((column) => (column[i] === null ? '–' : valueFormat(column[i]!)))]),
  };

  const layout = (width: number, height: number, active: number | null): PlotLayout => {
    const finite = tops.flat().filter((v): v is number => v !== null);
    const lo = yMin ?? Math.min(0, ...finite);
    const hi = yMax ?? Math.max(lo + 1, ...finite);
    const plotHeight = Math.max(40, height - PAD_TOP - AXIS_BAND);
    const ticks = niceTicks(lo, hi, Math.max(2, Math.floor(plotHeight / 48)));
    const y0 = yMin ?? at(ticks, 0);
    const y1 = yMax ?? at(ticks, ticks.length - 1);
    const tickFormat = axisFormat(ticks);
    const left = Math.ceil(Math.max(...ticks.map((t) => textWidth(tickFormat(t))))) + 12;
    const plotWidth = Math.max(40, width - left - PAD_RIGHT);
    const n = data.length;
    const step = n > 1 ? plotWidth / (n - 1) : 0;
    const x = (i: number) => left + (n > 1 ? i * step : plotWidth / 2);
    const y = (v: number) => PAD_TOP + plotHeight * (1 - (v - y0) / (y1 - y0 || 1));
    const baseline = y(Math.min(Math.max(0, y0), y1));
    const shownTicks = ticks.filter((t) => t >= y0 && t <= y1);

    // Thin the x labels so they never overlap.
    const labels = data.map((row) => indexFormat(row[index]));
    const labelWidth = Math.max(...labels.map(textWidth), 0) + 16;
    const every = Math.max(1, Math.ceil(labelWidth / (step || plotWidth)));

    const path = (column: Array<number | null>) => {
      let d = '';
      let pen = false;
      column.forEach((v, i) => {
        if (v === null) return void (pen = false);
        d += `${pen ? 'L' : 'M'}${x(i)},${y(v)}`;
        pen = true;
      });
      return d;
    };
    // Area under a series: to the baseline, or to the series below it when stacked. Gaps split the area.
    const area = (si: number) => {
      const top = at(tops, si);
      const below = stacked && si > 0 ? at(tops, si - 1) : null;
      const runs: number[][] = [];
      top.forEach((v, i) => {
        if (v === null || (!stacked && at(at(values, si), i) === null)) return void runs.push([]);
        if (!runs.length) runs.push([]);
        at(runs, runs.length - 1).push(i);
      });
      return runs
        .filter((run) => run.length)
        .map((run) => {
          const upper = run.map((i) => `${x(i)},${y(at(top, i)!)}`).join('L');
          const lower = run
            .slice()
            .reverse()
            .map((i) => `${x(i)},${below ? y(below[i] ?? 0) : baseline}`)
            .join('L');
          return `M${upper}L${lower}Z`;
        })
        .join('');
    };

    const content = (
      <svg width={width} height={height} aria-hidden focusable="false">
        <g className="ui-chart__grid">
          {shownTicks.map((t) => (
            <line key={t} x1={left} x2={left + plotWidth} y1={Math.round(y(t)) + 0.5} y2={Math.round(y(t)) + 0.5} />
          ))}
        </g>
        <line className="ui-chart__axis" x1={left} x2={left + plotWidth} y1={Math.round(baseline) + 0.5} y2={Math.round(baseline) + 0.5} />
        <g className="ui-chart__ticks">
          {shownTicks.map((t) => (
            <text key={t} className="ui-chart__tick" x={left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle">
              {tickFormat(t)}
            </text>
          ))}
          {labels.map((text, i) =>
            i % every ? null : (
              <text
                key={i}
                className="ui-chart__tick"
                x={Math.min(Math.max(x(i), labelWidth / 2 - 8), width - labelWidth / 2 + 8)}
                y={PAD_TOP + plotHeight + 18}
                textAnchor="middle"
              >
                {text}
              </text>
            ),
          )}
        </g>
        {kind === 'area'
          ? resolved.map((s, si) => <path key={s.key} className="ui-chart__area" d={area(si)} fill={s.color} />)
          : null}
        {resolved.map((s, si) => (
          <path key={s.key} className="ui-chart__line" d={path(at(tops, si))} stroke={s.color} />
        ))}
        {active !== null ? (
          <g>
            <line className="ui-chart__crosshair" x1={Math.round(x(active)) + 0.5} x2={Math.round(x(active)) + 0.5} y1={PAD_TOP} y2={PAD_TOP + plotHeight} />
            {resolved.map((s, si) =>
              at(at(tops, si), active) === null ? null : (
                <circle key={s.key} className="ui-chart__dot" cx={x(active)} cy={y(at(at(tops, si), active)!)} r={4} fill={s.color} />
              ),
            )}
          </g>
        ) : null}
      </svg>
    );

    return {
      content,
      count: n,
      indexAt: (px) => (n ? Math.min(n - 1, Math.max(0, n > 1 ? Math.round((px - left) / step) : 0)) : null),
      anchor: (i) => {
        const ys = tops.map((column) => column[i]).filter((v): v is number => typeof v === 'number');
        return { x: x(i), y: ys.length ? y(Math.max(...ys)) : PAD_TOP };
      },
    };
  };

  return { resolved, describe, table, layout };
}

function cartesianChart(kind: 'line' | 'area', displayName: string) {
  const Chart = React.forwardRef<HTMLElement, AreaChartProps>(function CartesianChart(props, ref) {
    const { data, index, series, indexLabel, valueFormat, indexFormat, yMin, yMax, stacked, height = 240, legend, ...rest } = props;
    const { resolved, describe, table, layout } = useCartesian(
      { data, index, series, indexLabel, valueFormat, indexFormat, yMin, yMax, stacked, label: rest.label },
      kind,
    );
    return (
      <ChartFrame
        ref={ref}
        kind={kind}
        legend={legend ?? resolved.length > 1}
        legendItems={resolved}
        legendShape={kind === 'line' ? 'line' : 'square'}
        table={table}
        height={height}
        layout={(width, active) => layout(width, height, active)}
        describe={describe}
        {...rest}
      />
    );
  });
  Chart.displayName = displayName;
  return Chart;
}

/**
 * Lines over time or across ordered categories, one per series. Hover or use the arrow keys to read every series
 * at a point; the Table button shows all values.
 */
export const LineChart: React.ForwardRefExoticComponent<LineChartProps & React.RefAttributes<HTMLElement>> =
  /* @__PURE__ */ cartesianChart('line', 'LineChart');

/** Like `LineChart` with a soft fill under each line; `stacked` adds the series up so the top edge is their total. */
export const AreaChart: React.ForwardRefExoticComponent<AreaChartProps & React.RefAttributes<HTMLElement>> =
  /* @__PURE__ */ cartesianChart('area', 'AreaChart');
