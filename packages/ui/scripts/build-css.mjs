// Concatenates tokens + component CSS into dist/styles.css inside cascade layers,
// so any un-layered app CSS overrides the library without !important.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { transform } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const tokens = readFileSync(require.resolve('@chenho1998/tokens/tokens.css'), 'utf8');
const coreParts = [
  'styles/base.css',
  'layout/layout.css',
  'actions/actions.css',
  'forms/forms.css',
  'overlays/overlays.css',
  'feedback/feedback.css',
  'navigation/navigation.css',
  'data/data.css',
  'navigation/more.css',
  'forms/more.css',
  'overlays/more.css',
  'data/more.css',
  'styles/extra.css',
];
// Expressive themes only: the shared [data-ui-style] recipe plus per-theme effects (they never match without a style).
const expressiveParts = ['styles/expressive.css', 'styles/themes.css'];
const read = (parts) => parts.map((p) => `/* ${p} */\n` + readFileSync(join(root, 'src', p), 'utf8')).join('\n');
const expressivePart = read(expressiveParts);
const coreComponents = read(coreParts);
const allComponents = read([...coreParts, ...expressiveParts]);

const coreSource = `@layer ui.reset, ui.tokens, ui.components;\n${tokens}\n@layer ui.components {\n${coreComponents}\n}\n`;
const expressiveSource = `@layer ui.components {\n${expressivePart}\n}\n`;
const fullSource = `@layer ui.reset, ui.tokens, ui.components;\n${tokens}\n@layer ui.components {\n${allComponents}\n}\n`;

// Minified for shipping (no lowering: nesting, layers and modern colour functions stay as written).
const [{ code: coreOut }, { code: expressiveOut }, { code: out }] = await Promise.all([
  transform(coreSource, { loader: 'css', minify: true, legalComments: 'none' }),
  transform(expressiveSource, { loader: 'css', minify: true, legalComments: 'none' }),
  transform(fullSource, { loader: 'css', minify: true, legalComments: 'none' }),
]);

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/core.css'), coreOut);
writeFileSync(join(root, 'dist/expressive.css'), expressiveOut);
writeFileSync(join(root, 'dist/styles.css'), out);

// Charts ship apart, like their JS entry: import '@chenho1998/ui/charts.css' alongside styles.css or core.css.
const { code: chartsOut } = await transform(`@layer ui.components {\n${read(['charts/charts.css'])}\n}\n`, {
  loader: 'css', minify: true, legalComments: 'none',
});
writeFileSync(join(root, 'dist/charts.css'), chartsOut);

const coreGz = gzipSync(coreOut).length / 1024;
const gz = gzipSync(out).length / 1024;
// Core CSS excludes the 7 built-in expressive themes; full styles.css includes everything (raised from 16 KB in v0.4).
// v0.5 raises core by what it measurably grew: 15.5 → 16.1 KB for NavigationMenu and the chart colour tokens,
// then 16.1 → 16.5 KB and styles.css 17.7 → 18.1 KB for the DataTable upgrades (resize, pin, expand, virtualise),
// then → 16.96 KB and styles.css → 18.58 KB for CheckboxCard, RadioCard and SortableList,
// then → 17.44 KB and styles.css → 19.08 KB for Editable and Image.
const CORE_BUDGET_KB = 17.5;
const BUDGET_KB = 19.5;
console.log(`core.css written (${(coreOut.length / 1024).toFixed(1)} KB, ${coreGz.toFixed(1)} KB gzipped, budget ${CORE_BUDGET_KB} KB)`);
console.log(`styles.css written (${(out.length / 1024).toFixed(1)} KB, ${gz.toFixed(1)} KB gzipped, budget ${BUDGET_KB} KB)`);
const chartsGz = gzipSync(chartsOut).length / 1024;
const CHARTS_BUDGET_KB = 2;
console.log(`charts.css written (${(chartsOut.length / 1024).toFixed(1)} KB, ${chartsGz.toFixed(1)} KB gzipped, budget ${CHARTS_BUDGET_KB} KB)`);
if (coreGz > CORE_BUDGET_KB || gz > BUDGET_KB || chartsGz > CHARTS_BUDGET_KB) {
  console.error('CSS bundle is over its size budget');
  process.exit(1);
}
