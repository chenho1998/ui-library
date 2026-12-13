---
'@chenho1998/ui': minor
---

Add `NavigationMenu`: a site header whose sections open panels of links on hover or click. Built on Radix Navigation Menu, so the arrow keys move between sections (reversed in right-to-left text), Escape closes a panel and returns focus to its section, and `active` marks the current page with `aria-current="page"`. `NavigationMenu.Link` takes an `icon` and a `description`, and works with router links through `asChild`; `NavigationMenu.Panel` lays links out in one to three columns; `NavigationMenu.Content` lines a panel up with the `start`, `center` or `end` of its item. Panels use the menu surface, so the built-in themes restyle them.
