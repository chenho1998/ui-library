---
'@chenho1998/ui': minor
---

Add `CheckboxCard`, `CheckboxCardGroup`, `RadioCard` and `RadioCardGroup`: large selectable cards for plans and settings. The whole card is the label of a real checkbox or radio, so clicking anywhere on it toggles it; the title names the control, and `meta` (such as a price) and `description` are read after it. Cards take an `icon` and extra content, groups lay cards out in a responsive grid or a fixed number of `columns`, and `indicator` puts the control at the `start` or `end`, or hides it (`none`). `CheckboxCardGroup` keeps the list of checked values (`value` / `defaultValue` / `onValueChange`); `RadioCardGroup` moves between cards with the arrow keys, reversed in right-to-left text. The built-in themes restyle the cards.
