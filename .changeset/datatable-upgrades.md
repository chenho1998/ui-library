---
'@chenho1998/ui': minor
---

DataTable and Table upgrades for bigger data:

- `DataTable` `columnToggle` adds a Columns menu for hiding and showing columns (`hiddenColumns` / `defaultHiddenColumns` / `onHiddenColumnsChange`; `hideable: false` keeps a column always on). Search only looks at the columns on screen.
- `resizableColumns` puts a handle on each header edge: drag it, or focus it and press the arrow keys (Shift for bigger steps). Widths are controllable (`columnWidths` / `defaultColumnWidths` / `onColumnWidthsChange`), respect `minWidth`, and a column can opt out with `resizable: false`.
- `pinFirstColumn` keeps the selection column and the first column in place while a wide table scrolls sideways, in either text direction.
- `renderExpanded` adds an expand button to each row that opens a detail row under it (`expanded` / `defaultExpanded` / `onExpandedChange`).
- `virtualize` renders only the rows in view, for thousands of unpaginated rows, with a sticky header and `aria-rowcount` / `aria-rowindex` so screen readers still hear each row's position.
- A visible caption now stays in view while the table scrolls sideways.
