# Roadmap

Planned work for `@yourorg/ui` and its Storybook docs site. Move items to **Recently done** when they merge, with a
link to the pull request.

## Upcoming

### Release

- [ ] **Cut the v0.4 release.** Four changesets are waiting in `.changeset/` (`v0-3-enhancements`,
      `themes-sidebar-components`, `anime-theme-fonts-multiselect`, `foundations-visual-refresh`), and
      `packages/*/package.json` are still at `0.1.0`. Run `pnpm changeset version`, review the generated changelogs,
      and publish.
- [ ] **Single source for the docs version.** The docs header reads `CURRENT_VERSION = 'v0.4.0'` and a per-component
      `version` from `apps/storybook/stories/componentRegistry.ts`, which are typed in by hand. Read it from
      `packages/ui/package.json` instead, so the docs can't drift from the published version.

### Quality

- [ ] **Typecheck the Storybook app.** `pnpm typecheck` covers `@yourorg/icons` and `@yourorg/ui` only;
      `apps/storybook` has no `tsconfig.json`, so stories, `ComponentDocPage.tsx` and `componentRegistry.ts` are not
      type-checked in CI. Add a `tsconfig.json` and include it in `pnpm typecheck`.
- [ ] **Visual tests for docs pages.** `apps/storybook/visual/visual.spec.ts` covers stories only. Add one docs
      page (for example Button) in light and dark mode, so changes to the docs header and preview frame are caught.

## Recently done

- Removed the unused `aria` field from the component registry and added this roadmap
  ([#8](https://github.com/chenho1998/ui-library/pull/8)).
- Tightened the component docs header: removed the Accessibility row, tinted the import line and kept it from
  splitting mid-statement, and showed the version as a tag
  ([#7](https://github.com/chenho1998/ui-library/pull/7)).
- Storybook opens in dark mode by default; the Light/Dark toggle still switches
  ([#6](https://github.com/chenho1998/ui-library/pull/6)).
- Redesigned the component docs header as a title block and one metadata card
  ([#6](https://github.com/chenho1998/ui-library/pull/6)).
