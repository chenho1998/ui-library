// Bundle-size budgets (spec: Technical architecture). Bundles each import the way an app would,
// with React external, then measures gzip size. Fails if any entry is over budget.
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const entries = {
  main: fileURLToPath(new URL('../dist/index.js', import.meta.url)),
  charts: fileURLToPath(new URL('../dist/charts.js', import.meta.url)),
};
const budgets = [
  { name: 'Button', imports: 'Button', kb: 3 },
  { name: 'TextField with Field', imports: 'TextField', kb: 4 },
  { name: 'Dialog, including its primitive', imports: 'Dialog', kb: 15 },
  { name: 'Typical page: Button, TextField, Dialog', imports: 'Button, TextField, Dialog, ThemeProvider', kb: 30 },
  { name: 'Form with useForm and TextField', imports: 'Form, useForm, TextField', kb: 4 },
  { name: 'NavigationMenu, including its primitive', imports: 'NavigationMenu', kb: 14 },
  // Raised from 70 KB in v0.2 and 90 KB in v0.4 as the suite grew to 60 components; single imports are unaffected.
  // v0.5 raises it only by what the main entry measurably grew: 94.5 → 96.9 KB for Toggle, AspectRatio, hooks,
  // 12 icons and Form, then → 100.3 KB for NavigationMenu (most of it the Radix primitive), then → 102.2 KB for the
  // DataTable upgrades, then → 103.3 KB for CheckboxCard and RadioCard, then → 104.6 KB for SortableList, then
  // → 105.2 KB for Editable. Big optional features ship from their own entry points (e.g. @chenho1998/ui/charts).
  { name: 'Everything', imports: '*', kb: 106 },
  // @chenho1998/ui/charts: its own entry, so none of this is in "Everything" above. Each chart includes the shared
  // frame (legend, table view, tooltip, keyboard reading) and the Toggle it uses for the table button.
  { name: 'charts: LineChart', from: 'charts', imports: 'LineChart', kb: 7 },
  { name: 'charts: BarChart', from: 'charts', imports: 'BarChart', kb: 7 },
  { name: 'charts: SegmentedBar', from: 'charts', imports: 'SegmentedBar', kb: 6 },
  { name: 'charts: everything', from: 'charts', imports: '*', kb: 9 },
];

let failed = false;
for (const b of budgets) {
  const dist = entries[b.from ?? 'main'];
  const contents = b.imports === '*' ? `export * from ${JSON.stringify(dist)};` : `export { ${b.imports} } from ${JSON.stringify(dist)};`;
  const res = await build({
    stdin: { contents, resolveDir: process.cwd(), loader: 'js' },
    bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent',
    external: ['react', 'react-dom', 'react/jsx-runtime'],
  });
  const kb = gzipSync(res.outputFiles[0].contents).length / 1024;
  const ok = kb <= b.kb;
  failed ||= !ok;
  console.log(`${ok ? '✓' : '✗'} ${b.name.padEnd(42)} ${kb.toFixed(1).padStart(5)} KB gzip  (budget ${b.kb} KB)`);
}
process.exit(failed ? 1 : 0);
