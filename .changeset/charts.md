---
'@chenho1998/ui': minor
'@chenho1998/tokens': minor
---

Add charts at `@chenho1998/ui/charts`, a separate entry point with its own styles (`import '@chenho1998/ui/charts.css'`), so apps that don't draw charts never load them: `LineChart`, `AreaChart` (optionally stacked), `BarChart` (columns or horizontal bars, side by side or stacked, with optional values at the bar ends) and `SegmentedBar` (one whole split into parts; use it instead of a donut). Every chart has round axis ticks, a legend for two or more series, a tooltip that lists every series and can be read with the arrow keys (announced to screen readers), and a Table button that shows all values; the table is always available to screen readers.

Tokens: add `--ui-color-chart-1` … `-8`, `--ui-color-chart-other`, `--ui-color-chart-grid` and `--ui-color-chart-axis` for light and dark. The eight series colours keep a fixed order chosen so that neighbouring series stay distinguishable for colour-blind readers.
