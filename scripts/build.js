// Builds the dist/ bundle: a minified ESM file and a minified IIFE file
// (global `PhoenixStaticKit`) for plain <script> drop-in without `type="module"`.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';

mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });

const shared = {
  entryPoints: ['src/index.js'],
  bundle: true,
  minify: true,
  sourcemap: true,
  target: ['es2019'],
};

await build({
  ...shared,
  format: 'esm',
  outfile: 'dist/phoenix-static-kit.esm.min.js',
});

await build({
  ...shared,
  format: 'iife',
  globalName: 'PhoenixStaticKit',
  outfile: 'dist/phoenix-static-kit.min.js',
});

console.log('Built dist/phoenix-static-kit.esm.min.js and dist/phoenix-static-kit.min.js');
