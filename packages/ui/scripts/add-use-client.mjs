// Adds 'use client' to the top of dist/index.js and dist/charts.js so React Server Components frameworks
// (Next.js App Router) treat the library as client code. tsup's `banner` can't do this:
// its Rollup tree-shaking pass strips module-level directives. The source map is shifted
// down one line (a leading ';' in `mappings` is an empty first line) so it stays accurate.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIRECTIVE = "'use client';";
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
// Both entry points: the main library and @chenho1998/ui/charts. Shared chunks need no directive: a module imported
// from a client module is client code too.
for (const entry of ['index', 'charts']) {
  const jsPath = join(dist, `${entry}.js`);
  const mapPath = join(dist, `${entry}.js.map`);
  const code = readFileSync(jsPath, 'utf8');
  if (!code.startsWith(DIRECTIVE)) {
    writeFileSync(jsPath, `${DIRECTIVE}\n${code}`);
    const map = JSON.parse(readFileSync(mapPath, 'utf8'));
    map.mappings = `;${map.mappings}`;
    writeFileSync(mapPath, JSON.stringify(map));
  }
  if (!readFileSync(jsPath, 'utf8').startsWith(`${DIRECTIVE}\n`)) {
    console.error(`dist/${entry}.js does not start with ${DIRECTIVE}`);
    process.exit(1);
  }
  console.log(`${DIRECTIVE} added to dist/${entry}.js`);
}
