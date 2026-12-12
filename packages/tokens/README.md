# @chenho1998/tokens

Design tokens for [`@chenho1998/ui`](https://www.npmjs.com/package/@chenho1998/ui): CSS variables, TypeScript constants,
an OKLCH palette generator and a Tailwind v4 preset. The build fails if any text and background pair misses WCAG AA
contrast.

**[Design tokens in Storybook](https://chenho1998.github.io/ui-library/?path=/docs/foundations-design-tokens--docs)** ·
[Source](https://github.com/chenho1998/ui-library/tree/main/packages/tokens)

## Install

```bash
pnpm add @chenho1998/tokens
```

You don't need to install it separately if you use `@chenho1998/ui`.

## Use

```css
/* CSS variables only */
@import '@chenho1998/tokens/tokens.css';

/* Tailwind v4 preset: import after tokens.css (or @chenho1998/ui/styles.css) */
@import '@chenho1998/tokens/tailwind.css';
```

```ts
import { tokens, generatePalette, contrast } from '@chenho1998/tokens';
```

The token source is also published as `@chenho1998/tokens/tokens.json`.

## License

MIT
