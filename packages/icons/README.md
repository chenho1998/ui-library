# @chenho1998/icons

A tree-shakeable set of 52 SVG icons for React, plus a `createIcon` helper for making your own. The same icons are
re-exported by name from [`@chenho1998/ui`](https://www.npmjs.com/package/@chenho1998/ui).

**[Icons in Storybook](https://chenho1998.github.io/ui-library/?path=/docs/foundations-icons--docs)** ·
[Source](https://github.com/chenho1998/ui-library/tree/main/packages/icons)

## Install

```bash
pnpm add @chenho1998/icons
```

Requires React 18.2 or 19. You don't need to install it separately if you use `@chenho1998/ui`.

## Use

```tsx
import { SearchIcon, createIcon } from '@chenho1998/icons';

<SearchIcon />;                   // decorative: hidden from assistive tech
<SearchIcon label="Search" />;    // meaningful: role="img" with an accessible name
<SearchIcon size="lg" />;         // sizes, or a number in px

const SparkIcon = createIcon('SparkIcon', <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" />);
```

Icons draw a 24 × 24 stroke in `currentColor`, so they take the surrounding text colour.

## Using another icon set

Components take any React node as an icon (`startIcon`, `icon`, `IconButton` children), so another set works alongside
this one. Match the sizes the components use: 16 px (`sm`) inside small controls and menus, 20 px (`md`) by default and
24 px (`lg`) for large buttons and empty states. Add the `ui-icon` class so the icon doesn't shrink in flex layouts,
and hide decorative icons from screen readers. For example, with Lucide:

```tsx
import { Rocket } from 'lucide-react';
import { Button, IconButton } from '@chenho1998/ui';

<Button startIcon={<Rocket size={16} className="ui-icon" aria-hidden />}>Launch</Button>
<IconButton aria-label="Launch"><Rocket size={20} className="ui-icon" aria-hidden /></IconButton>
```

For a few one-off icons, draw them with `createIcon` instead: they get the same sizes and accessibility props.

## License

MIT
