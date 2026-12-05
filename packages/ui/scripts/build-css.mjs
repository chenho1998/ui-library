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
const tokens = readFileSync(require.resolve('@yourorg/tokens/tokens.css'), 'utf8');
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
  'styles/themes.css',
];
const expressivePart = `/* styles/expressive.css */\n` + readFileSync(join(root, 'src/styles/expressive.css'), 'utf8');
const coreComponents = coreParts.map((p) => `/* ${p} */\n` + readFileSync(join(root, 'src', p), 'utf8')).join('\n');
const allComponents = [...coreParts.slice(0, -1), 'styles/expressive.css', 'styles/themes.css']
  .map((p) => `/* ${p} */\n` + readFileSync(join(root, 'src', p), 'utf8'))
  .join('\n');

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

const coreGz = gzipSync(coreOut).length / 1024;
const gz = gzipSync(out).length / 1024;
// Core CSS excludes the 5 optional art-direction themes; full styles.css includes everything (raised from 16 KB in v0.4).
const CORE_BUDGET_KB = 16;
const BUDGET_KB = 18;
console.log(`core.css written (${(coreOut.length / 1024).toFixed(1)} KB, ${coreGz.toFixed(1)} KB gzipped, budget ${CORE_BUDGET_KB} KB)`);
console.log(`styles.css written (${(out.length / 1024).toFixed(1)} KB, ${gz.toFixed(1)} KB gzipped, budget ${BUDGET_KB} KB)`);
if (coreGz > CORE_BUDGET_KB || gz > BUDGET_KB) {
  console.error('CSS bundle is over its size budget');
  process.exit(1);
}
