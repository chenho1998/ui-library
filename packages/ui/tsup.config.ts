import { defineConfig } from 'tsup';

// 'use client' is added by scripts/add-use-client.mjs after this build: a `banner` would be
// stripped by the Rollup tree-shaking pass.
export default defineConfig({
  // Charts are a separate entry (@chenho1998/ui/charts); code they share with the main entry lands in a common chunk,
  // so both entries use the same ThemeProvider context.
  entry: { index: 'src/index.ts', charts: 'src/charts/index.ts' },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  external: ['react', 'react-dom', /^@radix-ui\//, '@chenho1998/tokens', '@chenho1998/icons'],
});
