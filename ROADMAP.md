# Roadmap

Planned work for `@yourorg/ui` and its Storybook docs site. Move items to **Recently done** when they merge, with a
link to the pull request.

## Upcoming

### Release

- [ ] **Publish `0.4.0` to npm.** Rename the placeholder `@yourorg/*` scope, add `NPM_TOKEN`, and set
      `ENABLE_RELEASE=true` in GitHub Actions so `changesets/action` publishes the `0.4.0` packages.

## Recently done

- Added light and dark mode Playwright visual regression tests for the `Button` component docs page
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Added `apps/storybook/tsconfig.json`, included `@yourorg/storybook` in `pnpm typecheck`, and fixed surfaced story
  and `createTheme({ neutral })` type issues
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Read package versions in the Storybook docs header directly from `packages/*/package.json` instead of hardcoded
  registry strings
  ([#9](https://github.com/chenho1998/ui-library/pull/9)).
- Cut the `0.4.0` release bump across `@yourorg/ui`, `@yourorg/tokens`, and `@yourorg/icons` with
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
