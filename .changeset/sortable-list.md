---
'@chenho1998/ui': minor
---

Add `SortableList`: a vertical list the user reorders by dragging a handle (mouse, pen or touch) or with the keyboard. Focus a handle and press Space to pick the item up, move it with the arrow keys (Home and End jump to the ends), then press Space to drop it or Escape to put it back; leaving the list also puts it back. Screen readers hear each step through a live region, and every string is in the locale (`reorder`, `sortableInstructions`, `sortablePickedUp`, `sortableMoved`, `sortableDropped`, `sortableCancelled`). `onReorder(items, { from, to, key })` fires once per drop that changed the order. The built-in themes restyle the rows.
