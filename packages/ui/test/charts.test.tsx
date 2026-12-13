import * as React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '../src';
import { AreaChart, BarChart, LineChart, SegmentedBar } from '../src/charts';
import { axisFormat, niceTicks } from '../src/charts/core';
import { axeViolations, renderUI } from './utils';

const months = [
  { month: 'Jan', revenue: 1200, costs: 800 },
  { month: 'Feb', revenue: 1500, costs: 900 },
  { month: 'Mar', revenue: 1350, costs: 950 },
  { month: 'Apr', revenue: 1800, costs: 1000 },
];
const twoSeries = [
  { key: 'revenue', label: 'Revenue' },
  { key: 'costs', label: 'Costs' },
];

const plot = () => screen.getByRole('group', { name: /Revenue and costs/ });
const tooltip = (container: HTMLElement) => container.querySelector<HTMLElement>('.ui-chart__tooltip');

describe('chart scales', () => {
  it('picks round ticks that cover the data', () => {
    expect(niceTicks(0, 1800, 4)).toEqual([0, 500, 1000, 1500, 2000]);
    expect(niceTicks(-3, 7, 5)).toEqual([-4, -2, 0, 2, 4, 6, 8]);
    expect(niceTicks(0, 0, 2)).toEqual([0, 0.5, 1]);
    expect(niceTicks(5, 5, 1)).toEqual([0, 5]);
    expect(niceTicks(0, 0.3, 3)).toEqual([0, 0.1, 0.2, 0.3]);
  });

  it('writes axis numbers in full under 10,000 and compact above', () => {
    expect(axisFormat([0, 2000, 4000])(2000)).toBe('2,000');
    expect(axisFormat([0, 20000, 40000])(20000)).toBe('20K');
  });
});

describe('LineChart', () => {
  it('draws a line per series with a legend, a named plot and a table of every value', async () => {
    const { container } = renderUI(<LineChart label="Revenue and costs, 2026" data={months} index="month" indexLabel="Month" series={twoSeries} />);
    expect(container.querySelector('figure.ui-chart')).toHaveAttribute('data-chart', 'line');
    expect(container.querySelectorAll('.ui-chart__line')).toHaveLength(2);
    expect(container.querySelector('.ui-chart__line')).toHaveAttribute('stroke', 'var(--ui-color-chart-1)');
    expect(within(container.querySelector('.ui-chart__legend')!).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Revenue', 'Costs']);
    expect(plot()).toHaveAttribute('aria-label', 'Revenue and costs, 2026. Use the arrow keys to read the values.');
    expect(plot()).toHaveAttribute('tabindex', '0');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');

    const table = screen.getByRole('table', { name: 'Revenue and costs, 2026' });
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Month', 'Revenue', 'Costs']);
    expect(within(table).getByRole('rowheader', { name: 'Apr' }).parentElement).toHaveTextContent('Apr1,8001,000');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('reads values with the arrow keys and announces them', () => {
    const { container } = renderUI(<LineChart label="Revenue and costs" data={months} index="month" series={twoSeries} />);
    act(() => plot().focus());
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    expect(tooltip(container)).toHaveTextContent('Jan1,200Revenue800Costs');
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('Jan: Revenue 1,200, Costs 800');
    expect(container.querySelectorAll('.ui-chart__dot')).toHaveLength(2);
    fireEvent.keyDown(plot(), { key: 'End' });
    expect(tooltip(container)).toHaveTextContent('Apr');
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    expect(tooltip(container)).toHaveTextContent('Apr');
    fireEvent.keyDown(plot(), { key: 'Home' });
    expect(tooltip(container)).toHaveTextContent('Jan');
    fireEvent.keyDown(plot(), { key: 'Escape' });
    expect(tooltip(container)).toBeNull();
  });

  it('follows the pointer to the nearest point and hides the tooltip when it leaves', () => {
    const { container } = renderUI(<LineChart label="Revenue and costs" data={months} index="month" series={twoSeries} />);
    fireEvent.pointerMove(plot(), { clientX: 470, clientY: 100 });
    expect(tooltip(container)).toHaveTextContent('Apr');
    expect(tooltip(container)).toHaveAttribute('data-side', 'left');
    fireEvent.pointerLeave(plot());
    expect(tooltip(container)).toBeNull();
  });

  it('swaps the chart for its table with the Table button', () => {
    const { container } = renderUI(<LineChart label="Revenue and costs" data={months} index="month" series={twoSeries} />);
    const toggle = screen.getByRole('button', { name: 'Table' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('table').parentElement).toHaveClass('ui-visually-hidden');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('table').parentElement).toHaveClass('ui-table-wrap');
    expect(container.querySelector('.ui-chart__plot')).not.toBeVisible();
  });

  it('leaves a gap for a missing value and has no legend for one series', () => {
    const data = [{ d: 'a', v: 1 }, { d: 'b', v: null }, { d: 'c', v: 3 }, { d: 'd', v: 4 }];
    const { container } = renderUI(<LineChart label="Gappy" data={data} index="d" series={[{ key: 'v' }]} />);
    expect(container.querySelector('.ui-chart__line')!.getAttribute('d')!.match(/M/g)).toHaveLength(2);
    expect(container.querySelector('.ui-chart__legend')).toBeNull();
    expect(screen.getByRole('table')).toHaveTextContent('b–');
  });

  it('keeps colour order fixed, honours a pinned colour and greys out a ninth series', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ key: `s${i}`, ...(i === 1 ? { color: 'tomato' } : {}) }));
    const row = Object.fromEntries(many.map((s, i) => [s.key, i]));
    const { container } = renderUI(<LineChart label="Many" data={[{ x: 'a', ...row }, { x: 'b', ...row }]} index="x" series={many} />);
    const strokes = [...container.querySelectorAll('.ui-chart__line')].map((p) => p.getAttribute('stroke'));
    expect(strokes[0]).toBe('var(--ui-color-chart-1)');
    expect(strokes[1]).toBe('tomato');
    expect(strokes[2]).toBe('var(--ui-color-chart-3)');
    expect(strokes[8]).toBe('var(--ui-color-chart-other)');
  });

  it('takes its strings from ThemeProvider locale', () => {
    render(
      <ThemeProvider locale={{ chartTable: 'Tabla', chartHint: 'Usa las flechas.' }}>
        <LineChart label="Ventas" data={months} index="month" series={twoSeries} />
      </ThemeProvider>,
    );
    expect(screen.getByRole('button', { name: 'Tabla' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Ventas. Usa las flechas.' })).toBeInTheDocument();
  });
});

describe('AreaChart', () => {
  it('fills under each line and, stacked, shows each series’ own value in the tooltip', () => {
    const { container } = renderUI(<AreaChart label="Revenue and costs" data={months} index="month" series={twoSeries} stacked />);
    expect(container.querySelector('figure')).toHaveAttribute('data-chart', 'area');
    expect(container.querySelectorAll('.ui-chart__area')).toHaveLength(2);
    expect(container.querySelector('.ui-chart__key')).toHaveAttribute('data-shape', 'square');
    act(() => plot().focus());
    fireEvent.keyDown(plot(), { key: 'ArrowRight' });
    // Raw values, not running totals (the top line sits at 2,000).
    expect(tooltip(container)).toHaveTextContent('Jan1,200Revenue800Costs');
  });
});

describe('BarChart', () => {
  it('draws one bar per category and series, with rounded data ends', async () => {
    const { container } = renderUI(<BarChart label="Revenue and costs" data={months} index="month" series={twoSeries} />);
    const bars = container.querySelectorAll('.ui-chart__bar');
    expect(bars).toHaveLength(8);
    expect(bars[0]!.getAttribute('d')).toContain('A4,4');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('stacks segments with a gap and rounds only the outer one', () => {
    const { container } = renderUI(<BarChart label="Revenue and costs" data={months} index="month" series={twoSeries} stacked showValues />);
    const bars = [...container.querySelectorAll('.ui-chart__bar')].map((b) => b.getAttribute('d')!);
    expect(bars).toHaveLength(8);
    expect(bars.slice(0, 4).every((d) => !d.includes('A'))).toBe(true);
    expect(bars.slice(4).every((d) => d.includes('A'))).toBe(true);
    expect([...container.querySelectorAll('.ui-chart__value')].map((t) => t.textContent)).toEqual(['2,000', '2,400', '2,300', '2,800']);
  });

  it('lays bars out horizontally and reads categories with the arrow keys', () => {
    const data = [
      { team: 'Design', hours: 120 },
      { team: 'Engineering', hours: 340 },
      { team: 'Support', hours: -20 },
    ];
    const { container } = renderUI(<BarChart label="Hours by team" data={data} index="team" series={[{ key: 'hours', label: 'Hours' }]} horizontal showValues />);
    expect(container.querySelector('figure')).toHaveAttribute('data-chart', 'bar-horizontal');
    expect(container.querySelector('.ui-chart__plot')).toHaveStyle({ height: `${3 * 36 + 28}px` });
    expect([...container.querySelectorAll('.ui-chart__value')].map((t) => t.textContent)).toEqual(['120', '340', '-20']);
    const group = screen.getByRole('group', { name: /Hours by team/ });
    act(() => group.focus());
    fireEvent.keyDown(group, { key: 'ArrowDown' });
    fireEvent.keyDown(group, { key: 'ArrowDown' });
    expect(tooltip(container)).toHaveTextContent('Engineering340Hours');
    expect(container.querySelector('.ui-chart__band')).not.toBeNull();
  });
});

describe('SegmentedBar', () => {
  const storage = [
    { label: 'Images', value: 460 },
    { label: 'Video', value: 300 },
    { label: 'Documents', value: 0 },
    { label: 'Other', value: 240 },
  ];

  it('draws the parts in proportion with their share printed, a legend and a table', async () => {
    const { container } = renderUI(<SegmentedBar label="Storage used" data={storage} valueFormat={(v) => `${v} GB`} />);
    const parts = container.querySelectorAll<HTMLElement>('.ui-segmented-bar__part');
    expect(parts).toHaveLength(3);
    expect([...parts].map((p) => p.style.flexGrow)).toEqual(['460', '300', '240']);
    expect(parts[0]).toHaveTextContent('46%');
    expect(parts[0]).toHaveAttribute('data-slot', '1');
    expect(screen.getByRole('group', { name: /Storage used: Images 460 GB \(46%\), Video 300 GB \(30%\), Other 240 GB \(24%\)/ })).toBeInTheDocument();
    expect(within(container.querySelector('.ui-chart__legend')!).getAllByRole('listitem')).toHaveLength(4);
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Part', 'Amount', 'Share']);
    expect(table).toHaveTextContent('Documents0 GB0%');
    expect(await axeViolations(container)).toEqual([]);
  });

  it('reads one part at a time and dims the others', () => {
    const { container } = renderUI(<SegmentedBar label="Storage used" data={storage} />);
    const group = screen.getByRole('group', { name: /Storage used/ });
    act(() => group.focus());
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    fireEvent.keyDown(group, { key: 'ArrowRight' });
    expect(tooltip(container)).toHaveTextContent('Video300');
    expect(container.querySelectorAll('[data-dimmed]')).toHaveLength(2);
  });

  it('as a thin bar prints nothing and has no legend or table button', () => {
    const { container } = renderUI(<SegmentedBar label="Storage used" data={storage} size="thin" />);
    expect(container.querySelector('figure')).toHaveAttribute('data-size', 'thin');
    expect(container.querySelector('.ui-segmented-bar__part')).toHaveTextContent('');
    expect(container.querySelector('.ui-chart__legend')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('table', { name: 'Storage used' })).toBeInTheDocument();
  });
});
