# Roadmap

Planned work for `@chenho1998/ui` and its Storybook docs site. Move items to **Recently done** when they merge, with a
link to the pull request.

## Upcoming

The v0.5 work is planned item by item, with what "done" means for each, in [docs/PLAN.md](docs/PLAN.md):
theme coverage for every component, Linux-only visual baselines, a `@chenho1998/ui/charts` entry point, the first npm
release, and the components other libraries have that this one lacks (forms, charts, navigation menu, Toggle,
AspectRatio, hooks, icons, DataTable upgrades, selectable cards, sortable lists, inline editing and images).

## Recently done

- Renamed the packages to `@chenho1998/*`, set them to publish publicly under the MIT license with a README each, and
  updated the Linux visual baselines that had kept CI red since #10
  ([#11](https://github.com/chenho1998/ui-library/pull/11)).
- Aligned the built-in themes with their personality designs, added a Density section to the Themes gallery, and
  added the themes catalog in `docs/THEMES.md`
  ([#10](https://github.com/chenho1998/ui-library/pull/10)).

- Added light and dark mode Playwright visual regression tests for the `Button` component docs page
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Added `apps/storybook/tsconfig.json`, included `@chenho1998/storybook` in `pnpm typecheck`, and fixed surfaced story
  and `createTheme({ neutral })` type issues
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Read package versions in the Storybook docs header directly from `packages/*/package.json` instead of hardcoded
  registry strings
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Cut the `0.4.0` release bump across `@chenho1998/ui`, `@chenho1998/tokens`, and `@chenho1998/icons` with
  `pnpm changeset version` and reviewed the generated changelogs
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Removed the unused `aria` field from the component registry and added this roadmap
  ([#8](https://github.com/chenho1998/ui-library/pull/8)).
- Tightened the component docs header: removed the Accessibility row, tinted the import line and kept it from
  splitting mid-statement, and showed the version as a tag
  ([#7](https://github.com/chenho1998/ui-library/pull/7)).
- Storybook opens in dark mode by default; the Light/Dark toggle still switches
  ([#6](https://github.com/chenho1998/ui-library/pull/6)).
- Redesigned the component docs header as a title block and one metadata card
  ([#6](https://github.com/chenho1998/ui-library/pull/6)).
