---
'@chenho1998/ui': minor
---

Align the built-in themes with their personality designs:

- `editorialTheme`: squared 4 px buttons instead of pills.
- `terminalTheme`, `brutalistTheme`, `neonTheme`: buttons keep their label case (no forced uppercase).
- `animeTheme`: light-mode outlines and offset shadows are sakura pink instead of dark plum.
- `sketchTheme`: graph-paper grid page background instead of ruled lines.
- `terminalTheme`: card titles get a `>` console prompt (hidden from assistive tech).
- `core.css` no longer bundles the per-theme effects; they ship in `expressive.css` (and `styles.css`), next to the expressive recipe they belong to.
