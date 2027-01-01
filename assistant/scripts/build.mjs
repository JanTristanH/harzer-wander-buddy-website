#!/usr/bin/env node
/** Bundles the chat page into ../assets/assistant and the service into dist/server.mjs. */
import path from 'node:path';
import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const shared = { absWorkingDir: root, bundle: true, logLevel: 'info', jsx: 'automatic' };
await Promise.all([
  build({ ...shared, entryPoints: { assistant: 'web/main.tsx' }, outdir: '../assets/assistant', format: 'esm', minify: true, target: ['es2022', 'safari16'], define: { 'process.env.NODE_ENV': '"production"' }, legalComments: 'linked' }),
  build({ ...shared, entryPoints: ['src/server.ts'], outfile: 'dist/server.mjs', platform: 'node', format: 'esm', target: 'node22', banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } }),
]);
