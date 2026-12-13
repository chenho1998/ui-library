import * as React from 'react';
import { cx } from '../utils';
import { useLocaleOverrides } from '../theme/ThemeProvider';
import { ChartFrame, at, formatNumber, textWidth, type ChartBaseProps, type PlotLayout } from './core';

export interface SegmentedBarPart {
  label: string;
  value: number;
  /** Any CSS colour. Defaults to the chart colours in order. */
  color?: string;
}

export interface SegmentedBarProps extends ChartBaseProps {
  /** The parts of the whole, in the order they are drawn. Six or fewer read best; fold the rest into "Other". */
  data: SegmentedBarPart[];
  /**
   * `'tall'` (28px) prints each part's share on it where it fits and has a legend; `'thin'` (8px) has no text, for
   * use beside figures that already name each part. Default `'tall'`.
   */
  size?: 'tall' | 'thin';
  /** What a tall bar prints on each part: its share (46%) or its amount. Default `'share'`. */
  show?: 'share' | 'value';
  /** Formats amounts in the tooltip, table and (with `show="value"`) on the bar. Default: grouped digits. */
  valueFormat?: (value: number) => string;
  /** Heading of the name column in the table view. Default `'Part'`. */
  indexLabel?: string;
}

let percent: Intl.NumberFormat | undefined;
const formatShare = (share: number) => (percent ??= new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 0 })).format(share);

/**
 * One whole split into parts, read at a glance: a storage quota by file type, a budget by team. Use it instead of a
 * donut or pie; to compare the parts with each other, use a horizontal `BarChart`.
 */
export const SegmentedBar = /* @__PURE__ */ React.forwardRef<HTMLElement, SegmentedBarProps>(function SegmentedBar(
  { data, size = 'tall', show = 'share', valueFormat = formatNumber, indexLabel = 'Part', label, legend, tableToggle, className, ...rest },
  ref,
) {
  const locale = useLocaleOverrides();
  const tall = size === 'tall';
  const parts = data.map((part, i) => ({
    ...part,
    value: Math.max(0, part.value),
    slot: part.color ? undefined : i < 8 ? i + 1 : undefined,
    color: part.color ?? (i < 8 ? `var(--ui-color-chart-${i + 1})` : 'var(--ui-color-chart-other)'),
  }));
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const share = (value: number) => (total ? value / total : 0);
  const drawn = parts.filter((p) => p.value > 0);
  const height = tall ? 28 : 8;

  const describe = (i: number) => {
    const part = at(drawn, i);
    return {
      title: part.label,
      rows: [{ label: formatShare(share(part.value)), value: valueFormat(part.value), color: part.color }],
    };
  };

  const layout = (width: number, active: number | null): PlotLayout => {
    const space = Math.max(0, width - 2 * Math.max(0, drawn.length - 1));
    const widths = drawn.map((p) => share(p.value) * space);
    const starts = widths.map((_, i) => widths.slice(0, i).reduce((a, w) => a + w + 2, 0));
    return {
      count: drawn.length,
      content: (
        <div className="ui-segmented-bar__track" aria-hidden>
          {drawn.map((part, i) => {
            const text = show === 'share' ? formatShare(share(part.value)) : valueFormat(part.value);
            const fits = tall && textWidth(text) + 16 <= at(widths, i);
            return (
              <div
                key={`${part.label}-${i}`}
                className="ui-segmented-bar__part"
                data-slot={part.slot}
                data-active={active === i ? '' : undefined}
                data-dimmed={active !== null && active !== i ? '' : undefined}
                style={{ flexGrow: part.value, background: part.color }}
              >
                {fits ? text : null}
              </div>
            );
          })}
        </div>
      ),
      indexAt: (x) => {
        const i = starts.findIndex((start, j) => x >= start - 1 && x <= start + at(widths, j) + 1);
        return i < 0 ? null : i;
      },
      anchor: (i) => ({ x: at(starts, i) + at(widths, i) / 2, y: height / 2 }),
    };
  };

  return (
    <ChartFrame
      ref={ref}
      kind={`segmented-${size}`}
      className={cx('ui-segmented-bar', className)}
      data-size={size}
      label={label}
      plotLabel={`${label}: ${drawn.map((p) => `${p.label} ${valueFormat(p.value)} (${formatShare(share(p.value))})`).join(', ')}`}
      legend={legend ?? tall}
      tableToggle={tableToggle ?? tall}
      legendItems={parts.map((p) => ({ label: p.label, color: p.color }))}
      legendShape="square"
      table={{
        head: [indexLabel, locale.chartAmount ?? 'Amount', locale.chartShare ?? 'Share'],
        rows: parts.map((p) => [p.label, valueFormat(p.value), formatShare(share(p.value))]),
      }}
      height={height}
      layout={layout}
      describe={describe}
      {...rest}
    />
  );
});
