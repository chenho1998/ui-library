# @chenho1998/ui

A themeable, accessible React component library: 102 components built on design tokens, with Radix UI handling complex
overlay, focus, keyboard and ARIA behaviour. Ships 8 themes, light and dark colour schemes, density scaling and RTL.

**[Live Storybook](https://chenho1998.github.io/ui-library/)** ·
[Source](https://github.com/chenho1998/ui-library)

## Install

```bash
pnpm add @chenho1998/ui
```

Requires React 18.2 or 19. Design tokens ([`@chenho1998/tokens`](https://www.npmjs.com/package/@chenho1998/tokens))
and icons ([`@chenho1998/icons`](https://www.npmjs.com/package/@chenho1998/icons)) are installed with it.

## Use

```tsx
import '@chenho1998/ui/styles.css';
import { ThemeProvider, Toaster, Button, TextField, toast } from '@chenho1998/ui';

export function App() {
  return (
    <ThemeProvider defaultColorScheme="system" storageKey="color-scheme">
      <TextField label="Email" type="email" required />
      <Button onClick={() => toast.success('Saved')}>Save</Button>
      <Toaster />
    </ThemeProvider>
  );
}
```

`styles.css` includes every component and all 8 themes. To load less CSS, import `@chenho1998/ui/core.css` instead, and
add `@chenho1998/ui/expressive.css` only when you use an expressive theme.

To avoid a flash of the wrong theme, put `getThemeScript('color-scheme')` in an inline `<script>` in the document head.

See the [repository README](https://github.com/chenho1998/ui-library#readme) for theming, the full component list and
bundle sizes.

## License

MIT
